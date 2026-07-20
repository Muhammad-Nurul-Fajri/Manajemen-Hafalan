import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, errorResponse, successResponse } from "@/lib/auth-middleware";

export async function GET(_request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "USTADZ") {
      return errorResponse("Unauthorized", 401);
    }

    const teacher = await prisma.teacher.findUnique({
      where: { userId: user.id },
      include: {
        students: {
          select: {
            id: true,
            nis: true,
            fullName: true,
          }
        }
      }
    });

    if (!teacher) {
      return errorResponse("Teacher profile not found", 404);
    }

    return successResponse(teacher.students, "Students retrieved successfully");
  } catch (error) {
    console.error("API /ustadz/students error:", error);
    return errorResponse("Internal server error", 500);
  }
}
