import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Force this route to use the Node.js runtime (required for Prisma + MySQL)
export const runtime = "nodejs";

export async function POST(request: Request) {
  // Check if DATABASE_URL is set
  if (!process.env.DATABASE_URL) {
    console.error("LOGIN API ERROR: DATABASE_URL environment variable is not set");
    return NextResponse.json(
      { error: "Database configuration missing. Please check environment variables." },
      { status: 500 }
    );
  }

  try {
    // Parse request body with error handling
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error("LOGIN API ERROR: Failed to parse JSON", parseError);
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const { email, password } = body as {
      email?: string;
      password?: string;
    };

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { error: "email and password are required" },
        { status: 400 }
      );
    }

    // Lazy import Prisma inside handler to catch initialization errors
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
      
      // Verify User model is available
      if (!prisma.user) {
        console.error("LOGIN API ERROR: User model not available in Prisma client");
        console.error("Available models:", Object.keys(prisma).filter(key => !key.startsWith('$') && !key.startsWith('_')));
        await prisma.$disconnect().catch(() => {});
        return NextResponse.json(
          { error: "Database configuration error. Please restart the server." },
          { status: 500 }
        );
      }
    } catch (prismaError: any) {
      console.error("LOGIN API ERROR: Failed to create Prisma client", prismaError);
      console.error("Error details:", prismaError?.message, prismaError?.stack);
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

    // Find user by email or mobile
    // MySQL string comparisons are typically case-insensitive, but we'll search both ways
    const identifier = email.trim();
    
    // Try to find user by email or mobile
    // For email: try both original and lowercase (to handle case differences)
    // For mobile: try exact match
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { email: identifier.toLowerCase() },
          { mobile: identifier }
        ]
      },
    });

    // Always disconnect Prisma before returning errors
    // If user not found, return invalid credentials
    if (!user) {
      await prisma.$disconnect().catch(() => {});
      console.log("LOGIN: User not found for identifier:", identifier);
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    console.log("LOGIN: User found - ID:", user.id, "Email:", user.email || "null", "Mobile:", user.mobile);

    // Compare password
    let isPasswordValid = false;
    try {
      isPasswordValid = await bcrypt.compare(password, user.password);
      console.log("LOGIN: Password comparison result:", isPasswordValid);
    } catch (compareError) {
      console.error("LOGIN: Password comparison error:", compareError);
      await prisma.$disconnect().catch(() => {});
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // If password mismatch, return invalid credentials
    if (!isPasswordValid) {
      await prisma.$disconnect().catch(() => {});
      console.log("LOGIN: Password mismatch for user ID:", user.id);
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Check if JWT_SECRET is set
    if (!process.env.JWT_SECRET) {
      console.error("LOGIN API ERROR: JWT_SECRET environment variable is not set");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // On success, return token and user data (without password)
    await prisma.$disconnect().catch(() => {});
    
    return NextResponse.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        mobile: user.mobile,
        email: user.email,
      },
    });
  } catch (error: any) {
    console.error("LOGIN API ERROR:", error);
    console.error("Error name:", error?.name);
    console.error("Error message:", error?.message);
    console.error("Error stack:", error?.stack);
    
    // Always return JSON, never HTML
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}
