import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/orders - Get my orders (CUSTOMER only)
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

    if (!hasRole(user, ["CUSTOMER", "SHOP", "ADMIN"])) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // If user is CUSTOMER, only show their orders
    // If user is SHOP/ADMIN, they can see their orders but should use /api/admin/orders for all orders
    const userId = user.userId;

    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    const orders = await prisma.order.findMany({
      where: {
        userId: userId,
      },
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
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    await prisma.$disconnect();

    const formattedOrders = orders.map((order) => ({
      id: order.id,
      userId: order.userId,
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
    console.error("ORDERS GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
