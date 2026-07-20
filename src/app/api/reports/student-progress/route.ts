import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, errorResponse, successResponse } from "@/lib/auth-middleware";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || (user.role !== "ADMIN" && user.role !== "USTADZ")) {
      return errorResponse("Unauthorized", 401);
    }

    const { searchParams } = request.nextUrl;
    const studentIdStr = searchParams.get("studentId");
    if (!studentIdStr) {
      return errorResponse("Student ID is required", 400);
    }

    const studentId = parseInt(studentIdStr, 10);
    if (isNaN(studentId)) {
      return errorResponse("Invalid Student ID", 400);
    }

    // If Ustadz, verify the student belongs to them
    let teacherProfile = null;
    if (user.role === "USTADZ") {
      teacherProfile = await prisma.teacher.findUnique({
        where: { userId: user.id },
      });
      if (!teacherProfile) {
        return errorResponse("Teacher profile not found", 404);
      }
    }

    // Retrieve student and check ownership if Ustadz
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        class: { select: { name: true } },
        teacher: { select: { id: true, fullName: true } },
      },
    });

    if (!student) {
      return errorResponse("Student not found", 404);
    }

    if (user.role === "USTADZ" && teacherProfile && student.teacherId !== teacherProfile.id) {
      return errorResponse("Forbidden: This student is not assigned to you", 403);
    }

    // Dates filters
    const startDateStr = searchParams.get("startDate");
    const endDateStr = searchParams.get("endDate");
    
    const dateQuery: Record<string, Date> = {};
    if (startDateStr) {
      dateQuery.gte = new Date(startDateStr);
    }
    if (endDateStr) {
      const end = new Date(endDateStr);
      end.setHours(23, 59, 59, 999);
      dateQuery.lte = end;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const memorizationWhere: Record<string, any> = {
      studentId: student.id,
    };
    if (startDateStr || endDateStr) {
      memorizationWhere.date = dateQuery;
    }

    // Get memorization records
    const memorizations = await prisma.memorization.findMany({
      where: memorizationWhere as any,
      include: {
        details: true,
        teacher: { select: { fullName: true } },
      },
      orderBy: { date: "desc" },
    });

    // Calculate statistics
    let totalZiyadah = 0;
    let totalMurajaah = 0;
    let totalQiraah = 0;
    let totalQiraahScore = 0;
    let scoredQiraahCount = 0;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    memorizations.forEach((m: any) => {
      if (m.type === "ZIYADAH") totalZiyadah++;
      else if (m.type === "MURAJAAH") totalMurajaah++;
      else if (m.type === "QIRAAH") {
        totalQiraah++;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        m.details.forEach((d: any) => {
          if (d.score !== null && d.score !== undefined) {
            totalQiraahScore += d.score;
            scoredQiraahCount++;
          }
        });
      }
    });

    const averageQiraahScore = scoredQiraahCount > 0 
      ? Math.round((totalQiraahScore / scoredQiraahCount) * 10) / 10 
      : null;

    return successResponse({
      student: {
        id: student.id,
        nis: student.nis,
        fullName: student.fullName,
        gender: student.gender,
        className: student.class?.name || "Tidak ada kelas",
        teacherName: student.teacher?.fullName || "Tidak ada pembimbing",
      },
      stats: {
        totalZiyadah,
        totalMurajaah,
        totalQiraah,
        averageQiraahScore,
      },
      memorizations,
    }, "Student progress retrieved successfully");

  } catch (error) {
    console.error("GET /api/reports/student-progress error:", error);
    return errorResponse("Internal server error", 500);
  }
}
