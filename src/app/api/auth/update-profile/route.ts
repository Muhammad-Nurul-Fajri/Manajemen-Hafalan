import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, successResponse, errorResponse } from "@/lib/auth-middleware";
import { Prisma } from "@prisma/client";

export async function PUT(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const { name, email, avatar } = body;

    if (!name || !email) {
      return errorResponse("Name and email are required fields", 400);
    }

    // Check if email is already taken by another user
    const emailCheck = await prisma.user.findFirst({
      where: {
        email,
        id: { not: authUser.id },
      },
    });

    if (emailCheck) {
      return errorResponse("Email is already taken by another user", 400);
    }

    const updatedData = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Update basic User data
      const user = await tx.user.update({
        where: { id: authUser.id },
        data: {
          name,
          email,
          avatar: avatar || undefined,
        },
        include: {
          role: true,
        },
      });

      // 2. Update role-specific table details
      if (user.role.name === "USTADZ") {
        const { phone, address, photo } = body;
        await tx.teacher.update({
          where: { userId: user.id },
          data: {
            fullName: name,
            phone,
            address,
            photo: photo || avatar || undefined,
          },
        });
      } else if (user.role.name === "PARENT") {
        const { fatherName, motherName, phone, address } = body;
        await tx.parent.update({
          where: { userId: user.id },
          data: {
            fatherName: fatherName || name,
            motherName,
            phone,
            address,
          },
        });
      }

      return user;
    });

    // 3. Log activity
    await prisma.activityLog.create({
      data: {
        userId: authUser.id,
        action: "UPDATE_PROFILE",
        entity: "USER",
        entityId: authUser.id,
        ip: request.headers.get("x-forwarded-for") || "127.0.0.1",
        userAgent: request.headers.get("user-agent") || "Unknown",
      },
    });

    // 4. Return updated user info
    const fullUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        role: true,
        teacher: true,
        parent: true,
      },
    });

    return successResponse({
      user: {
        id: fullUser?.id,
        email: fullUser?.email,
        name: fullUser?.name,
        avatar: fullUser?.avatar,
        role: fullUser?.role.name,
        teacher: fullUser?.teacher,
        parent: fullUser?.parent,
      },
    }, "Profile updated successfully");
  } catch (error) {
    console.error("Update Profile API error:", error);
    return errorResponse("Internal server error", 500);
  }
}
