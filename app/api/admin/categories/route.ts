import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/admin/categories - List all categories (ADMIN/SHOP only)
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

    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    await prisma.$disconnect();

    return NextResponse.json({ 
      categories: categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        image: cat.image,
        productCount: cat._count.products,
        createdAt: cat.createdAt.toISOString(),
      }))
    });
  } catch (error: any) {
    console.error("ADMIN CATEGORIES GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}

// POST /api/admin/categories - Create category (ADMIN/SHOP only)
export async function POST(request: Request) {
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
        { error: "Forbidden: Only SHOP and ADMIN can create categories" },
        { status: 403 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const { name, image } = body as {
      name?: string;
      image?: string;
    };

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 }
      );
    }

    // Validate image: must be from uploads directory (no external URLs)
    if (image && typeof image === 'string' && image.trim() && !image.startsWith('/uploads/')) {
      return NextResponse.json(
        { error: "Image must be uploaded from device. External URLs are not allowed." },
        { status: 400 }
      );
    }

    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        image: image?.trim() || null,
      },
    });

    await prisma.$disconnect();

    return NextResponse.json(
      { category },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("ADMIN CATEGORIES POST API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
