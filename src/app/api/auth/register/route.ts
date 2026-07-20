import { NextRequest } from "next/server";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/auth-middleware";
import { Prisma } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, fatherName, motherName, phone, address } = await request.json();

    // 1. Validation
    if (!email || !password || !name || !fatherName) {
      return errorResponse("Email, password, name, and father name are required fields", 400);
    }

    // 2. Check if email already registered
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return errorResponse("Email is already registered", 400);
    }

    // 3. Find Parent Role
    const parentRole = await prisma.role.findFirst({
      where: { name: { equals: "PARENT" } },
    });

    if (!parentRole) {
      return errorResponse("Parent role not found in system. Please seed roles.", 500);
    }

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Create user and parent record in a transaction
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          roleId: parentRole.id,
          isActive: true,
        },
      });

      const parent = await tx.parent.create({
        data: {
          userId: user.id,
          fatherName,
          motherName,
          phone,
          address,
        },
      });

      return { user, parent };
    });

    // 6. Write activity log
    await prisma.activityLog.create({
      data: {
        userId: result.user.id,
        action: "REGISTER",
        entity: "USER",
        entityId: result.user.id,
        ip: request.headers.get("x-forwarded-for") || "127.0.0.1",
        userAgent: request.headers.get("user-agent") || "Unknown",
      },
    });

    return successResponse(
      {
        user: {
          id: result.user.id,
          email: result.user.email,
          name: result.user.name,
          role: "PARENT",
        },
      },
      "Parent registration successful"
    );
  } catch (error) {
    console.error("Register API error:", error);
    return errorResponse("Internal server error", 500);
  }
}
