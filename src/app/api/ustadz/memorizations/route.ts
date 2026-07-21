import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser, errorResponse, successResponse } from "@/lib/auth-middleware";
import { calculateGrade } from "@/lib/utils";
import { Prisma } from "@prisma/client";
import { QURAN_SURAHS } from "@/lib/quran-data";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || user.role !== "USTADZ") {
      return errorResponse("Unauthorized", 401);
    }

    const data = await request.json();
    const studentId = data.studentId;

    if (!studentId) {
      return errorResponse("Student ID is required", 400);
    }

    // Normalize into array of items
    let items: any[] = [];
    if (Array.isArray(data.items)) {
      items = data.items;
    } else {
      const { type, surah, startVerse, endVerse, status, score, notes } = data;
      items = [{ type, surah, startVerse, endVerse, status, score, notes }];
    }

    if (items.length === 0) {
      return errorResponse("At least one setoran item is required", 400);
    }

    // Validate all items
    for (const item of items) {
      if (!item.type || !item.surah || !item.startVerse || !item.endVerse || !item.status) {
        return errorResponse("Missing required fields in one or more items", 400);
      }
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

    // Use a transaction to create memorization and notification
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const createdMemos = [];
      const memoDate = data.date ? new Date(data.date) : new Date();

      for (const item of items) {
        let gradeDetails: { score?: number; grade?: string } = {};
        if (item.type === "QIRAAH" && item.score !== undefined && item.score !== null && item.score !== "") {
          const calc = calculateGrade(Number(item.score));
          gradeDetails = {
            score: Number(item.score),
            grade: calc.label,
          };
        }

        const surahObj = QURAN_SURAHS.find(s => s.name === item.surah);
        const surahNumber = surahObj ? surahObj.number : 1;

        const memo = await tx.memorization.create({
          data: {
            studentId: student.id,
            teacherId: teacher.id,
            type: item.type,
            date: memoDate,
            status: item.status,
            notes: item.notes || null,
            details: {
              create: {
                surah: item.surah,
                surahNumber,
                startVerse: Number(item.startVerse),
                endVerse: Number(item.endVerse),
                ...gradeDetails
              }
            }
          },
          include: { details: true }
        });
        createdMemos.push(memo);
      }

      // Create notification for parent if student has a parent linked
      if (student.parentId && student.parent?.userId) {
        let msg = `${student.fullName} telah menyetorkan hafalan:\n`;
        items.forEach((item, index) => {
          let itemMsg = `${index + 1}. ${item.type}: ${item.surah} (Ayat ${item.startVerse}-${item.endVerse})`;
          if (item.type === "QIRAAH" && item.score !== undefined && item.score !== null && item.score !== "") {
            const calc = calculateGrade(Number(item.score));
            itemMsg += ` (Nilai: ${item.score} - ${calc.label})`;
          }
          itemMsg += ` [${item.status === "PASSED" ? "Lulus" : "Mengulang"}]`;
          msg += itemMsg + "\n";
        });

        await tx.notification.create({
          data: {
            userId: student.parent.userId,
            title: `Setoran Baru (${items.length}): ${student.fullName}`,
            message: msg.slice(0, 1000), // Safety check on length
            type: "assessment",
            data: JSON.stringify({ studentId: student.id })
          }
        });
      }

      // Log activity
      await tx.activityLog.create({
        data: {
          userId: user.id,
          action: "CREATE",
          entity: "MEMORIZATION",
          entityId: createdMemos[0]?.id || 0,
          details: `Input ${items.length} setoran untuk ${student.fullName}`,
          ip: request.headers.get("x-forwarded-for") || "127.0.0.1",
        }
      });

      return createdMemos;
    });

    return successResponse(result, "Memorizations saved successfully");
  } catch (error) {
    console.error("API /ustadz/memorizations POST error:", error);
    return errorResponse("Internal server error", 500);
  }
}
