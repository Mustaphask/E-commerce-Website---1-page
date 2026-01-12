import { NextResponse } from "next/server";

export const runtime = "nodejs";

// POST /api/newsletter - Subscribe to newsletter
export async function POST(request: Request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error("NEWSLETTER POST API ERROR: Failed to parse JSON", parseError);
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const { email } = body as {
      email?: string;
    };

    if (!email || !email.trim()) {
      return NextResponse.json(
        { error: "email is required" },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json(
        { error: "Invalid email format" },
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
      
      // Verify Newsletter model is available
      if (!prisma.newsletter) {
        console.error("NEWSLETTER POST API ERROR: Newsletter model not available in Prisma client");
        await prisma.$disconnect().catch(() => {});
        return NextResponse.json(
          { error: "Newsletter model not available. Please restart the dev server and run 'npx prisma generate'." },
          { status: 500 }
        );
      }
    } catch (prismaError: any) {
      console.error("NEWSLETTER POST API ERROR: Failed to create Prisma client", prismaError);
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

    // Check if email already exists
    const existing = await prisma.newsletter.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (existing) {
      await prisma.$disconnect().catch(() => {});
      return NextResponse.json(
        { error: "This email is already subscribed" },
        { status: 409 }
      );
    }

    // Create newsletter subscription
    const subscription = await prisma.newsletter.create({
      data: {
        email: email.trim().toLowerCase(),
      },
    });

    await prisma.$disconnect().catch(() => {});

    return NextResponse.json(
      { 
        success: true, 
        message: "Successfully subscribed to newsletter",
        subscription: {
          id: subscription.id,
          email: subscription.email,
          createdAt: subscription.createdAt.toISOString(),
        }
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("NEWSLETTER POST API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}

// GET /api/newsletter - Get all newsletter subscriptions (Admin only - optional)
export async function GET(request: Request) {
  try {
    // Lazy import Prisma inside handler
    let prisma;
    try {
      if (typeof globalThis !== 'undefined') {
        const globalForPrisma = globalThis as any;
        if (globalForPrisma.prisma) {
          try {
            await globalForPrisma.prisma.$disconnect().catch(() => {});
          } catch (e) {}
          delete globalForPrisma.prisma;
        }
      }

      const { PrismaClient } = await import("@prisma/client");
      const { PrismaMariaDb } = await import("@prisma/adapter-mariadb");
      
      prisma = new PrismaClient({
        adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
      });
      
      if (!prisma.newsletter) {
        console.error("NEWSLETTER GET API ERROR: Newsletter model not available");
        await prisma.$disconnect().catch(() => {});
        return NextResponse.json(
          { error: "Newsletter model not available. Please restart the dev server and run 'npx prisma generate'." },
          { status: 500 }
        );
      }
    } catch (prismaError: any) {
      console.error("NEWSLETTER GET API ERROR: Failed to create Prisma client", prismaError);
      return NextResponse.json(
        { error: "Server error: Failed to initialize database client" },
        { status: 500 }
      );
    }

    const subscriptions = await prisma.newsletter.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    await prisma.$disconnect().catch(() => {});

    return NextResponse.json({ 
      subscriptions: subscriptions.map(sub => ({
        id: sub.id,
        email: sub.email,
        createdAt: sub.createdAt.toISOString(),
      }))
    });
  } catch (error: any) {
    console.error("NEWSLETTER GET API ERROR:", error);
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
