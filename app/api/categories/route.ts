import { NextResponse } from "next/server";

export const runtime = "nodejs";

// GET /api/categories - List all categories (public)
export async function GET(request: Request) {
  try {
    const { PrismaClient } = await import("@prisma/client");
    const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
    
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    const categories = await prisma.category.findMany({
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
        createdAt: cat.createdAt.toISOString(),
      }))
    });
  } catch (error: any) {
    console.error("CATEGORIES GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
