import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/orders/[id] - Get my order details (CUSTOMER only)
export async function GET(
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

    if (!hasRole(user, ["CUSTOMER", "SHOP", "ADMIN"])) {
      return NextResponse.json(
        { error: "Forbidden" },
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

    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    const order = await prisma.order.findUnique({
      where: { id: orderId },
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

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    // If user is CUSTOMER, only allow access to their own orders
    // If user is SHOP/ADMIN, they can access any order
    if (user.role === "CUSTOMER" && order.userId !== user.userId) {
      return NextResponse.json(
        { error: "Forbidden: You can only access your own orders" },
        { status: 403 }
      );
    }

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
    console.error("ORDER GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
