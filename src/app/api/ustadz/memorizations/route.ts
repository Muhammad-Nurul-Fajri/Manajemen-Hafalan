import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, errorResponse, successResponse } from "@/lib/auth-middleware";
import { calculateGrade } from "@/lib/utils";
import { Prisma } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "USTADZ") {
      return errorResponse("Unauthorized", 401);
    }

    const data = await request.json();
    const { studentId, type, surah, startVerse, endVerse, status, score, notes } = data;

    if (!studentId || !type || !surah || !startVerse || !endVerse || !status) {
      return errorResponse("Missing required fields", 400);
    }

    const teacher = await prisma.teacher.findUnique({ where: { userId: user.id } });
    if (!teacher) {
      return errorResponse("Teacher profile not found", 404);
    }

    // Verify the student belongs to this teacher
    const student = await prisma.student.findFirst({
      where: { id: parseInt(studentId), teacherId: teacher.id },
      include: { parent: { include: { user: true } } }
    });

    if (!student) {
      return errorResponse("Student not found or not assigned to you", 404);
    }

    let gradeDetails: { score?: number; grade?: string } = {};
    if (type === "QIRAAH" && score !== undefined) {
      const calc = calculateGrade(Number(score));
      gradeDetails = {
        score: Number(score),
        grade: calc.label,
      };
    }

    // Use a transaction to create memorization and notification
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const memo = await tx.memorization.create({
        data: {
          studentId: student.id,
          teacherId: teacher.id,
          type,
          date: new Date(),
          status,
          notes,
          details: {
            create: {
              surah,
              surahNumber: 1, // You could look this up from quran-data if passed, defaulting for now
              startVerse: Number(startVerse),
              endVerse: Number(endVerse),
              ...gradeDetails
            }
          }
        },
        include: { details: true }
      });

      // Create notification for parent if student has a parent linked
      if (student.parentId && student.parent?.userId) {
        let msg = `${student.fullName} telah menyetorkan hafalan ${type} (${surah} ayat ${startVerse}-${endVerse}).`;
        if (type === "QIRAAH" && gradeDetails.grade) {
           msg += ` Nilai: ${gradeDetails.score} (${gradeDetails.grade}).`;
        }

        await tx.notification.create({
          data: {
            userId: student.parent.userId,
            title: `Setoran ${type} Baru: ${student.fullName}`,
            message: msg,
            type: "assessment",
            data: JSON.stringify({ studentId: student.id, memorizationId: memo.id })
          }
        });
      }

      // Log activity
      await tx.activityLog.create({
        data: {
          userId: user.id,
          action: "CREATE",
          entity: "MEMORIZATION",
          entityId: memo.id,
          details: `Input setoran ${type} untuk ${student.fullName}`,
          ip: request.headers.get("x-forwarded-for") || "127.0.0.1",
        }
      });

      return memo;
    });

    return successResponse(result, "Memorization saved successfully");
  } catch (error) {
    console.error("API /ustadz/memorizations POST error:", error);
    return errorResponse("Internal server error", 500);
  }
}
