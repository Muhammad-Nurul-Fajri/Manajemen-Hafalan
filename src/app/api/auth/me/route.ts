import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, successResponse, errorResponse } from "@/lib/auth-middleware";

export async function GET(_request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return unauthorizedResponse();
    }

    // Fetch user details including relationships based on role
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        role: true,
        teacher: true,
        parent: {
          include: {
            students: {
              select: {
                id: true,
                nis: true,
                fullName: true,
                gender: true,
                class: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return errorResponse("User profile not found", 404);
    }

    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        isActive: user.isActive,
        role: user.role.name,
        teacher: user.teacher,
        parent: user.parent,
      },
    }, "Profile retrieved successfully");
  } catch (error) {
    console.error("Profile API error:", error);
    return errorResponse("Internal server error", 500);
  }
}
