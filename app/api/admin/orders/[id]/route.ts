import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// PUT /api/admin/orders/[id] - Update order status (SHOP/ADMIN only)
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
        { error: "Forbidden: Only SHOP and ADMIN can update order status" },
        { status: 403 }
      );
    }

    const orderId = parseInt(params.id);

    if (isNaN(orderId)) {
      return NextResponse.json(
        { error: "Invalid order ID" },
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

    const { status } = body as {
      status?: string;
    };

    if (!status) {
      return NextResponse.json(
        { error: "status is required" },
        { status: 400 }
      );
    }

    if (!["PENDING", "CONFIRMED", "SHIPPED", "CANCELLED"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be one of: PENDING, CONFIRMED, SHIPPED, CANCELLED" },
        { status: 400 }
      );
    }

    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    // Check if order exists
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!existingOrder) {
      await prisma.$disconnect();
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status: status as any },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            mobile: true,
          },
        },
      },
    });

    await prisma.$disconnect();

    return NextResponse.json({
      order: {
        id: order.id,
        userId: order.userId,
        user: order.user,
        subtotal: Number(order.subtotal),
        status: order.status,
        shipping: {
          fullName: order.shippingFullName,
          phone: order.shippingPhone,
          address: order.shippingAddress,
          city: order.shippingCity,
          notes: order.shippingNotes,
        },
        items: order.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          name: item.name,
          price: Number(item.price),
          qty: item.qty,
          image: item.image,
          product: item.product
            ? {
                id: item.product.id,
                name: item.product.name,
                image: item.product.image,
              }
            : null,
        })),
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
      },
    });
  } catch (error: any) {
    console.error("ADMIN ORDER PUT API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
