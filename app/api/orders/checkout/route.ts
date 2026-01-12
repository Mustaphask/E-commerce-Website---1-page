import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

// Force this route to use the Node.js runtime (required for Prisma + MySQL)
export const runtime = "nodejs";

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

    // Extract token
    const token = authHeader.substring(7); // Remove "Bearer " prefix

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Verify JWT_SECRET is set
    if (!process.env.JWT_SECRET) {
      console.error("CHECKOUT API ERROR: JWT_SECRET environment variable is not set");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    // Verify and decode token
    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Extract userId from token payload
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
      console.error("CHECKOUT API ERROR: Failed to parse JSON", parseError);
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const { shipping, items } = body as {
      shipping?: {
        fullName?: string;
        phone?: string;
        address?: string;
        city?: string;
        notes?: string;
      };
      items?: Array<{
        productId?: number;
        name: string;
        price: number;
        qty: number;
        image?: string;
      }>;
    };

    // Validate required fields
    if (!shipping || !items || items.length === 0) {
      return NextResponse.json(
        { error: "shipping and items are required" },
        { status: 400 }
      );
    }

    if (!shipping.fullName || !shipping.phone || !shipping.address || !shipping.city) {
      return NextResponse.json(
        { error: "All shipping fields (fullName, phone, address, city) are required" },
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
      const prismaModule = await import("@prisma/client") as any;
      const PrismaClient = prismaModule.PrismaClient;
      const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
      
      // Create a fresh Prisma client instance
      prisma = new PrismaClient({
        adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
      });
      
      // Verify Order model is available
      if (!prisma.order) {
        console.error("CHECKOUT API ERROR: Order model not available in Prisma client");
        console.error("Available models:", Object.keys(prisma).filter(key => !key.startsWith('$') && !key.startsWith('_')));
        return NextResponse.json(
          { error: "Order model not available. Please restart the dev server and run 'npx prisma generate'." },
          { status: 500 }
        );
      }
    } catch (prismaError: any) {
      console.error("CHECKOUT API ERROR: Failed to create Prisma client", prismaError);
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

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
    });

    if (!user) {
      await prisma.$disconnect().catch(() => {});
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Calculate subtotal
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

    // Verify productIds exist before creating order items
    const orderItemsData = await Promise.all(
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
            console.log(`CHECKOUT: Product ${item.productId} not found or check failed, setting productId to null`);
            productId = null;
          }
        } else {
          // No productId, invalid, or Product model not available - set to null
          productId = null;
        }
        
        return {
          productId: productId, // Explicitly set to null if product doesn't exist
          name: item.name,
          price: item.price,
          qty: item.qty,
          image: item.image || null,
        };
      })
    );

    // Create order in database
    let order;
    try {
      order = await prisma.order.create({
        data: {
          userId: Number(userId),
          subtotal: subtotal,
          status: "PENDING",
          shippingFullName: shipping.fullName,
          shippingPhone: shipping.phone,
          shippingAddress: shipping.address,
          shippingCity: shipping.city,
          shippingNotes: shipping.notes || null,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: true,
        },
      });
    } catch (createError: any) {
      console.error("CHECKOUT: Failed to create order", createError);
      console.error("Order items data:", JSON.stringify(orderItemsData, null, 2));
      await prisma.$disconnect().catch(() => {});
      throw createError;
    }

    // Disconnect Prisma
    await prisma.$disconnect().catch(() => {});

    // Return success response
    return NextResponse.json({
      orderId: order.id,
      success: true,
    });
  } catch (error: any) {
    console.error("CHECKOUT API ERROR:", error);
    console.error("Error name:", error?.name);
    console.error("Error message:", error?.message);
    console.error("Error stack:", error?.stack);
    
    // Always return JSON, never HTML
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
