import { NextResponse } from "next/server";
import { verifyToken, hasRole } from "@/lib/auth";

export const runtime = "nodejs";

// DELETE /api/admin/contact/[id] - Delete contact message (ADMIN only)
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

    if (!hasRole(user, ["ADMIN"])) {
      return NextResponse.json(
        { error: "Forbidden: Only ADMIN can delete contact messages" },
        { status: 403 }
      );
    }

    const messageId = parseInt(params.id);

    if (isNaN(messageId)) {
      return NextResponse.json(
        { error: "Invalid message ID" },
        { status: 400 }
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
        console.error("ADMIN CONTACT DELETE API ERROR: ContactMessage model not available in Prisma client");
        await prisma.$disconnect().catch(() => {});
        return NextResponse.json(
          { error: "ContactMessage model not available. Please restart the dev server and run 'npx prisma generate'." },
          { status: 500 }
        );
      }
    } catch (prismaError: any) {
      console.error("ADMIN CONTACT DELETE API ERROR: Failed to create Prisma client", prismaError);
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

    // Check if message exists
    const existingMessage = await prisma.contactMessage.findUnique({
      where: { id: messageId },
    });

    if (!existingMessage) {
      await prisma.$disconnect().catch(() => {});
      return NextResponse.json(
        { error: "Message not found" },
        { status: 404 }
      );
    }

    await prisma.contactMessage.delete({
      where: { id: messageId },
    });

    await prisma.$disconnect().catch(() => {});

    return NextResponse.json({ message: "Contact message deleted successfully" });
  } catch (error: any) {
    console.error("ADMIN CONTACT DELETE API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
