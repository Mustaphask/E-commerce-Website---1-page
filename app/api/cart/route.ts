import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";

// GET /api/cart - Get user's cart
export async function GET(request: Request) {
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
        console.error("CART GET API ERROR: Cart model not available in Prisma client");
        console.error("Available models:", Object.keys(prisma).filter(key => !key.startsWith('$') && !key.startsWith('_')));
        await prisma.$disconnect().catch(() => {});
        return NextResponse.json(
          { error: "Cart model not available. Please restart the dev server and run 'npx prisma generate'." },
          { status: 500 }
        );
      }
    } catch (prismaError: any) {
      console.error("CART GET API ERROR: Failed to create Prisma client", prismaError);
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

    // Get or create cart
    let cart = await prisma.cart.findUnique({
      where: { userId: Number(userId) },
      include: { items: true },
    });

    if (!cart) {
      // Create empty cart
      cart = await prisma.cart.create({
        data: {
          userId: Number(userId),
        },
        include: { items: true },
      });
    }

    // Convert to CartItem format
    const items = cart.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      price: Number(item.price),
      qty: item.qty,
      image: item.image || undefined,
    }));

    await prisma.$disconnect();

    return NextResponse.json({ items });
  } catch (error: any) {
    console.error("CART GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
