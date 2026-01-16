import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/products/[id] - Get single product
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const productId = parseInt(params.id);

    if (isNaN(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    await prisma.$disconnect();

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // Only return active products to public, or all products to authenticated users
    const authHeader = request.headers.get("authorization");
    const user = await verifyToken(authHeader);
    const isAdmin = user && hasRole(user, ["SHOP", "ADMIN"]);

    if (!product.isActive && !isAdmin) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      product: {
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
      },
    });
  } catch (error: any) {
    console.error("PRODUCT GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}

// PUT /api/products/[id] - Update product (SHOP/ADMIN only)
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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
        { error: "Forbidden: Only SHOP and ADMIN can update products" },
        { status: 403 }
      );
    }

    const productId = parseInt(params.id);

    if (isNaN(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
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

    const { name, description, price, image, stockQty, categoryId, isActive } = body as {
      name?: string;
      description?: string;
      price?: number;
      image?: string;
      stockQty?: number;
      categoryId?: number;
      isActive?: boolean;
    };

    // Validate image: must be from uploads directory (no external URLs)
    if (image !== undefined && image !== null && typeof image === 'string' && image.trim() && !image.startsWith('/uploads/')) {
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

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      await prisma.$disconnect();
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // Verify category exists if provided
    if (categoryId !== undefined) {
      if (categoryId !== null) {
        const category = await prisma.category.findUnique({
          where: { id: categoryId },
        });
        if (!category) {
          await prisma.$disconnect();
          return NextResponse.json(
            { error: "Category not found" },
            { status: 404 }
          );
        }
      }
    }

    // Build update data object (only include provided fields)
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) {
      if (price < 0) {
        await prisma.$disconnect();
        return NextResponse.json(
          { error: "price must be non-negative" },
          { status: 400 }
        );
      }
      updateData.price = price;
    }
    if (image !== undefined) updateData.image = image;
    if (stockQty !== undefined) updateData.stockQty = stockQty;
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (isActive !== undefined) updateData.isActive = isActive;

    const product = await prisma.product.update({
      where: { id: productId },
      data: updateData,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    await prisma.$disconnect();

    return NextResponse.json({
      product: {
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
      },
    });
  } catch (error: any) {
    console.error("PRODUCT PUT API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/products/[id] - Soft delete product (SHOP/ADMIN only)
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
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
        { error: "Forbidden: Only SHOP and ADMIN can delete products" },
        { status: 403 }
      );
    }

    const productId = parseInt(params.id);

    if (isNaN(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      await prisma.$disconnect();
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    // Soft delete: set isActive to false
    const product = await prisma.product.update({
      where: { id: productId },
      data: { isActive: false },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    await prisma.$disconnect();

    return NextResponse.json({
      message: "Product deleted successfully",
      product: {
        id: product.id,
        name: product.name,
        isActive: product.isActive,
      },
    });
  } catch (error: any) {
    console.error("PRODUCT DELETE API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
