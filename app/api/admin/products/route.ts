import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/admin/products - List all products including inactive (ADMIN/SHOP only)
export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const user = await verifyToken(authHeader);

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!hasRole(user, ["SHOP", "ADMIN"])) {
      return NextResponse.json(
        { error: "Forbidden: Only SHOP and ADMIN can access this endpoint" },
        { status: 403 }
      );
    }

    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    const products = await prisma.product.findMany({
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    await prisma.$disconnect();

    // Convert Decimal to number for JSON response
    const formattedProducts = products.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price),
      image: product.image,
      stockQty: product.stockQty,
      isActive: product.isActive,
      category: product.category
        ? {
            id: product.category.id,
            name: product.category.name,
          }
        : null,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    }));

    return NextResponse.json({ products: formattedProducts });
  } catch (error: any) {
    console.error("ADMIN PRODUCTS GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
