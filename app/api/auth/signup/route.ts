import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Force this route to use the Node.js runtime (required for Prisma + MySQL)
export const runtime = "nodejs";

export async function POST(request: Request) {
  // Check if DATABASE_URL is set
  if (!process.env.DATABASE_URL) {
    console.error("SIGNUP API ERROR: DATABASE_URL environment variable is not set");
    return NextResponse.json(
      { error: "Database configuration missing. Please check environment variables." },
      { status: 500 }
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
      console.error("SIGNUP API ERROR: User model not available in Prisma client");
      console.error("Available models:", Object.keys(prisma).filter(key => !key.startsWith('$') && !key.startsWith('_')));
      await prisma.$disconnect().catch(() => {});
      return NextResponse.json(
        { error: "Database configuration error. Please restart the server." },
        { status: 500 }
      );
    }
  } catch (prismaError: any) {
    console.error("SIGNUP API ERROR: Failed to create Prisma client", prismaError);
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

  try {
    // Parse request body with error handling
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error("SIGNUP API ERROR: Failed to parse JSON", parseError);
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const { name, mobile, email, password } = body as {
      name?: string;
      mobile?: string;
      email?: string;
      password?: string;
    };

    // Trim and validate required fields
    const trimmedName = name?.trim() || '';
    const trimmedMobile = mobile?.trim() || '';
    const trimmedPassword = password?.trim() || '';
    const trimmedEmail = email?.trim() || '';

    if (!trimmedName || !trimmedMobile || !trimmedPassword) {
      return NextResponse.json(
        { error: "name, mobile and password are required" },
        { status: 400 }
      );
    }

    if (trimmedPassword.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 }
      );
    }

    // Check for duplicate mobile
    const existingByMobile = await prisma.user.findUnique({
      where: { mobile: trimmedMobile },
    });

    if (existingByMobile) {
      await prisma.$disconnect().catch(() => {});
      return NextResponse.json(
        { error: "Mobile already registered" },
        { status: 409 }
      );
    }

    // Check for duplicate email if provided
    if (trimmedEmail) {
      const existingByEmail = await prisma.user.findUnique({
        where: { email: trimmedEmail },
      });

      if (existingByEmail) {
        await prisma.$disconnect().catch(() => {});
        return NextResponse.json(
          { error: "Email already registered" },
          { status: 409 }
        );
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(trimmedPassword, 10);

    // Create user with role CUSTOMER
    const newUser = await prisma.user.create({
      data: {
        name: trimmedName,
        mobile: trimmedMobile,
        email: trimmedEmail || null,
        password: hashedPassword,
        role: "CUSTOMER",
      },
    });

    // Check if JWT_SECRET is set
    if (!process.env.JWT_SECRET) {
      console.error("SIGNUP API ERROR: JWT_SECRET environment variable is not set");
      await prisma.$disconnect().catch(() => {});
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    // Generate JWT token (auto-login after signup)
    const token = jwt.sign(
      { userId: newUser.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Disconnect Prisma
    await prisma.$disconnect().catch(() => {});

    // Return token and user data (same format as login)
    return NextResponse.json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        role: newUser.role,
        mobile: newUser.mobile,
        email: newUser.email,
      },
    });
  } catch (error: any) {
    console.error("SIGNUP API ERROR:", error);
    console.error("Error name:", error?.name);
    console.error("Error message:", error?.message);
    console.error("Error stack:", error?.stack);
    
    // Disconnect Prisma if connected
    if (prisma) {
      await prisma.$disconnect().catch(() => {});
    }
    
    // Always return JSON, never HTML
    return NextResponse.json(
      { error: error?.message || "Server error" },
      { status: 500 }
    );
  }
}

