import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/admin/users - List all users (ADMIN only)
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

    if (!hasRole(user, ["ADMIN"])) {
      return NextResponse.json(
        { error: "Forbidden: Only ADMIN can access this endpoint" },
        { status: 403 }
      );
    }

    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        mobile: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    await prisma.$disconnect();

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error("ADMIN USERS GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
