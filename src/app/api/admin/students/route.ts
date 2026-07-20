import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRole, errorResponse, successResponse } from "@/lib/auth-middleware";
import * as bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";

    const where = search
      ? {
          OR: [
            { fullName: { contains: search } },
            { nis: { contains: search } },
          ],
        }
      : {};

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: {
          class: { select: { id: true, name: true } },
          teacher: { select: { id: true, fullName: true } },
          parent: { select: { id: true, fatherName: true } },
          _count: { select: { memorizations: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.student.count({ where }),
    ]);

    return successResponse(students, "Students retrieved", {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("GET /api/admin/students error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const data = await request.json();
    const {
      nis, fullName, gender, birthPlace, birthDate,
      address, teacherId, classId, parentId,
    } = data;

    if (!nis || !fullName || !gender) {
      return errorResponse("Missing required fields (nis, fullName, gender)", 400);
    }

    const existingNis = await prisma.student.findUnique({ where: { nis } });
    if (existingNis) return errorResponse("NIS sudah terdaftar", 409);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const student = await tx.student.create({
        data: {
          nis,
          fullName,
          gender,
          birthPlace: birthPlace || null,
          birthDate: birthDate ? new Date(birthDate) : null,
          address: address || null,
          teacherId: teacherId ? parseInt(teacherId) : null,
          classId: classId ? parseInt(classId) : null,
          parentId: parentId ? parseInt(parentId) : null,
        },
        include: {
          class: { select: { id: true, name: true } },
          teacher: { select: { id: true, fullName: true } },
        },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          action: "CREATE",
          entity: "STUDENT",
          entityId: student.id,
          details: `Admin menambahkan santri baru: ${fullName} (${nis})`,
        },
      });

      return student;
    });

    return successResponse(result, "Student created successfully");
  } catch (error) {
    console.error("POST /api/admin/students error:", error);
    return errorResponse("Internal server error", 500);
  }
}
