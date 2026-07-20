import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, errorResponse, successResponse } from "@/lib/auth-middleware";

export async function GET(_request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "PARENT") {
      return errorResponse("Unauthorized", 401);
    }

    const parent = await prisma.parent.findUnique({
      where: { userId: user.id },
      include: {
        students: {
          include: {
            class: true,
            teacher: true,
            memorizations: {
              include: { details: true },
              orderBy: { date: 'desc' },
              take: 5
            }
          }
        }
      }
    });

    if (!parent) return errorResponse("Parent profile not found", 404);

    return successResponse(parent.students, "Children retrieved successfully");
  } catch (error) {
    console.error("API /parent/children error:", error);
    return errorResponse("Internal server error", 500);
  }
}
