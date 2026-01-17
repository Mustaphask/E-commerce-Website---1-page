import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

// Force this route to use the Node.js runtime (required for Prisma + MySQL)
export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    // Get Authorization header
    const authHeader = request.headers.get("authorization");
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Extract token
    const token = authHeader.substring(7); // Remove "Bearer " prefix

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Verify JWT_SECRET is set
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET environment variable is not set");
      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    // Verify and decode token
    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Extract userId from token payload
    const userId = decoded.userId || decoded.id || decoded.sub;
    
    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Lazy import Prisma inside handler to catch initialization errors
    let prisma;
    try {
      const prismaModule = await import("@/lib/prisma");
      prisma = prismaModule.default;
    } catch (prismaError: any) {
      console.error("ME API ERROR: Failed to import Prisma client", prismaError);
      return NextResponse.json(
        { message: "Server error" },
        { status: 500 }
      );
    }

    if (!prisma) {
      return NextResponse.json(
        { message: "Server error" },
        { status: 500 }
      );
    }

    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
      select: {
        id: true,
        name: true,
        role: true,
        mobile: true,
        email: true,
        address: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Return user data
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        mobile: user.mobile,
        email: user.email,
        address: user.address,
      },
    });
  } catch (error: any) {
    console.error("ME API ERROR:", error);
    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
