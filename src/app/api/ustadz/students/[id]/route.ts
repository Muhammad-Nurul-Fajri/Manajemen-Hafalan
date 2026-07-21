import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRole, errorResponse, successResponse } from "@/lib/auth-middleware";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await checkRole(["USTADZ", "ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const resolvedParams = await params;
    const studentId = parseInt(resolvedParams.id, 10);

    if (isNaN(studentId)) {
      return errorResponse("Invalid student ID", 400);
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        class: { select: { id: true, name: true } },
        teacher: { select: { id: true, fullName: true } },
        parent: { select: { id: true, fatherName: true, phone: true } },
        memorizations: {
          include: {
            details: true,
          },
          orderBy: { date: "desc" },
        },
      },
    });

    if (!student) {
      return errorResponse("Santri tidak ditemukan", 404);
    }

    // Compute statistics
    let totalZiyadah = 0;
    let totalMurajaah = 0;
    let totalQiraah = 0;
    let totalScoreSum = 0;
    let totalScoreCount = 0;

    student.memorizations.forEach((m) => {
      if (m.type === "ZIYADAH") totalZiyadah++;
      else if (m.type === "MURAJAAH") totalMurajaah++;
      else if (m.type === "QIRAAH") totalQiraah++;

      m.details.forEach((d) => {
        if (d.score !== null) {
          totalScoreSum += d.score;
          totalScoreCount++;
        }
      });
    });

    const averageScore = totalScoreCount > 0 ? totalScoreSum / totalScoreCount : 0;

    const data = {
      ...student,
      stats: {
        totalZiyadah,
        totalMurajaah,
        totalQiraah,
        averageScore,
      },
    };

    return successResponse(data, "Student details retrieved");
  } catch (error) {
    console.error("GET /api/ustadz/students/[id] error:", error);
    return errorResponse("Internal server error", 500);
  }
}
