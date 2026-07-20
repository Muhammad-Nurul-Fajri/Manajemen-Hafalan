import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRole, errorResponse, successResponse } from "@/lib/auth-middleware";

export async function GET(_request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalTeachers, totalStudents, todayMemorizations, recentActivity] = await Promise.all([
      prisma.teacher.count(),
      prisma.student.count(),
      prisma.memorization.count({
        where: { date: { gte: today } }
      }),
      prisma.activityLog.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, role: { select: { name: true } }, avatar: true } }
        }
      })
    ]);

    const notMemorized = totalStudents - todayMemorizations;

    return successResponse({
      stats: {
        totalTeachers,
        totalStudents,
        todayMemorizations,
        notMemorized: notMemorized < 0 ? 0 : notMemorized
      },
      recentActivity
    }, "Dashboard data retrieved");
  } catch (error) {
    console.error("API /admin/dashboard GET error:", error);
    return errorResponse("Internal server error", 500);
  }
}
