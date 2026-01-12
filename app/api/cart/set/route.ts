import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";

// POST /api/cart/set - Set/update user's cart
export async function POST(request: Request) {
  try {
    // Get Authorization header
    const authHeader = request.headers.get("authorization");
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);

    if (!process.env.JWT_SECRET) {
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    // Verify token
    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = decoded.userId || decoded.id || decoded.sub;
    
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Parse request body
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const { items } = body as {
      items?: Array<{
        productId?: number;
        name: string;
        price: number;
        qty: number;
        image?: string;
      }>;
    };

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { error: "items must be an array" },
        { status: 400 }
      );
    }

    // Lazy import Prisma inside handler to catch initialization errors
    let prisma;
    try {
      // Clear the global Prisma cache to force a fresh instance
      if (typeof globalThis !== 'undefined') {
        const globalForPrisma = globalThis as any;
        if (globalForPrisma.prisma) {
          try {
            await globalForPrisma.prisma.$disconnect().catch(() => {});
          } catch (e) {
            // Ignore disconnect errors
          }
          delete globalForPrisma.prisma;
        }
      }

      // Import PrismaClient and adapter directly
      const { PrismaClient } = await import("@prisma/client");
      const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
      
      // Create a fresh Prisma client instance
      prisma = new PrismaClient({
        adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
      });
      
      // Verify Cart model is available
      if (!prisma.cart) {
        console.error("CART SET API ERROR: Cart model not available in Prisma client");
        console.error("Available models:", Object.keys(prisma).filter(key => !key.startsWith('$') && !key.startsWith('_')));
        await prisma.$disconnect().catch(() => {});
        return NextResponse.json(
          { error: "Cart model not available. Please restart the dev server and run 'npx prisma generate'." },
          { status: 500 }
        );
      }
    } catch (prismaError: any) {
      console.error("CART SET API ERROR: Failed to create Prisma client", prismaError);
      console.error("Error details:", prismaError?.message, prismaError?.stack);
      return NextResponse.json(
        { error: "Server error: Failed to initialize database client" },
        { status: 500 }
      );
    }

    if (!prisma) {
      return NextResponse.json(
        { error: "Server error" },
        { status: 500 }
      );
    }

    // If Product model doesn't exist, we'll set all productIds to null
    const hasProductModel = !!prisma.product;

    // Get or create cart
    let cart = await prisma.cart.findUnique({
      where: { userId: Number(userId) },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          userId: Number(userId),
        },
      });
    }

    // Delete all existing cart items
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    // Create new cart items
    if (items.length > 0) {
      // Verify productIds exist, set to null if they don't
      const cartItemsData = await Promise.all(
        items.map(async (item) => {
          let productId: number | null = null;
          
          // If productId is provided and valid, check if product exists
          if (item.productId && item.productId > 0 && hasProductModel) {
            try {
              const product = await prisma.product.findUnique({
                where: { id: item.productId },
                select: { id: true },
              });
              if (product) {
                productId = item.productId;
              } else {
                // Product doesn't exist, set to null
                productId = null;
              }
            } catch (error) {
              // If check fails, set to null
              console.log(`CART SET: Product ${item.productId} not found or check failed, setting productId to null`);
              productId = null;
            }
          } else {
            // No productId, invalid, or Product model not available - set to null
            productId = null;
          }
          
          return {
            cartId: cart.id,
            productId: productId, // Explicitly set to null if product doesn't exist
            name: item.name,
            price: item.price,
            qty: item.qty,
            image: item.image || null,
          };
        })
      );

      // Create cart items - productId will be null for non-existent products
      try {
        await prisma.cartItem.createMany({
          data: cartItemsData,
        });
      } catch (createError: any) {
        console.error("CART SET: Failed to create cart items", createError);
        console.error("Cart items data:", JSON.stringify(cartItemsData, null, 2));
        throw createError;
      }
    }

    await prisma.$disconnect();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("CART SET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
