import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/admin/orders - List all orders (SHOP/ADMIN only)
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // Optional filter by status

    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    const where: any = {};
    if (status && ["PENDING", "CONFIRMED", "SHIPPED", "CANCELLED"].includes(status)) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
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
      orderBy: {
        createdAt: "desc",
      },
    });

    await prisma.$disconnect();

    const formattedOrders = orders.map((order) => ({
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
    }));

    return NextResponse.json({ orders: formattedOrders });
  } catch (error: any) {
    console.error("ADMIN ORDERS GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
