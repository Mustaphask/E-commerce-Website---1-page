import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/admin/contact - Get all contact messages (ADMIN only)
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

    // Lazy import Prisma inside handler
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
      
      // Verify ContactMessage model is available
      if (!prisma.contactMessage) {
        console.error("ADMIN CONTACT GET API ERROR: ContactMessage model not available in Prisma client");
        await prisma.$disconnect().catch(() => {});
        return NextResponse.json(
          { error: "ContactMessage model not available. Please restart the dev server and run 'npx prisma generate'." },
          { status: 500 }
        );
      }
    } catch (prismaError: any) {
      console.error("ADMIN CONTACT GET API ERROR: Failed to create Prisma client", prismaError);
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

    // Get all contact messages from database
    const messages = await prisma.contactMessage.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    await prisma.$disconnect().catch(() => {});

    return NextResponse.json({ messages });
  } catch (error: any) {
    console.error("ADMIN CONTACT GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
