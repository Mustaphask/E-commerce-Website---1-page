import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

export interface AuthUser {
  userId: number;
  role: "CUSTOMER" | "SHOP" | "ADMIN";
}

/**
 * Verify JWT token from Authorization header
 */
export async function verifyToken(authHeader: string | null): Promise<AuthUser | null> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.substring(7);
  
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET not configured");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as any;
    const userId = decoded.userId || decoded.id || decoded.sub;
    const role = decoded.role;

    if (!userId) {
      return null;
    }

    // Fetch user from database to get current role
    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
    });

    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
      select: { id: true, role: true },
    });

    await prisma.$disconnect();

    if (!user) {
      return null;
    }

    return {
      userId: user.id,
      role: user.role,
    };
  } catch (error) {
    return null;
  }
}

/**
 * Check if user has required role(s)
 */
export function hasRole(user: AuthUser | null, allowedRoles: ("CUSTOMER" | "SHOP" | "ADMIN")[]): boolean {
  if (!user) {
    return false;
  }
  return allowedRoles.includes(user.role);
}
