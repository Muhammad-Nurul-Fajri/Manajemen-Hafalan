import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRole, errorResponse, successResponse } from "@/lib/auth-middleware";
import { Prisma } from "@prisma/client";

// ─── GET /api/admin/classes ─────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const { searchParams } = request.nextUrl;
    const page  = parseInt(searchParams.get("page")  || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";

    const where: Prisma.ClassWhereInput = search
      ? { name: { contains: search } }
      : {};

    const [classes, total] = await Promise.all([
      prisma.class.findMany({
        where,
        include: {
          room:    { select: { id: true, name: true } },
          teacher: { select: { id: true, fullName: true } },
          _count:  { select: { students: true } },
        },
        skip:    (page - 1) * limit,
        take:    limit,
        orderBy: { name: "asc" },
      }),
      prisma.class.count({ where }),
    ]);

    return successResponse(classes, "Classes retrieved", {
      page, limit, total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("GET /api/admin/classes error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// ─── POST /api/admin/classes ────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const { name, roomId, teacherId, capacity } = await request.json();
    if (!name) return errorResponse("Nama kelas wajib diisi", 400);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const cls = await tx.class.create({
        data: {
          name,
          roomId:    roomId    ? parseInt(roomId)    : null,
          teacherId: teacherId ? parseInt(teacherId) : null,
          capacity:  capacity  ? parseInt(capacity)  : 30,
        },
        include: {
          room:    { select: { id: true, name: true } },
          teacher: { select: { id: true, fullName: true } },
          _count:  { select: { students: true } },
        },
      });

      await tx.activityLog.create({
        data: {
          userId:   user.id,
          action:   "CREATE",
          entity:   "CLASS",
          entityId: cls.id,
          details:  `Admin membuat kelas baru: ${name}`,
        },
      });
      return cls;
    });

    return successResponse(result, "Class created successfully");
  } catch (error) {
    console.error("POST /api/admin/classes error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// ─── PUT /api/admin/classes ──────────────────────────────────────────────────
export async function PUT(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const { id, name, roomId, teacherId, capacity } = await request.json();
    if (!id || !name) return errorResponse("ID dan nama kelas wajib diisi", 400);

    const existing = await prisma.class.findUnique({ where: { id: parseInt(id) } });
    if (!existing) return errorResponse("Kelas tidak ditemukan", 404);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const cls = await tx.class.update({
        where: { id: parseInt(id) },
        data: {
          name,
          roomId:    roomId    ? parseInt(roomId)    : null,
          teacherId: teacherId ? parseInt(teacherId) : null,
          capacity:  capacity  ? parseInt(capacity)  : existing.capacity,
        },
        include: {
          room:    { select: { id: true, name: true } },
          teacher: { select: { id: true, fullName: true } },
          _count:  { select: { students: true } },
        },
      });

      await tx.activityLog.create({
        data: {
          userId:   user.id,
          action:   "UPDATE",
          entity:   "CLASS",
          entityId: cls.id,
          details:  `Admin memperbarui kelas: ${name}`,
        },
      });
      return cls;
    });

    return successResponse(result, "Class updated successfully");
  } catch (error) {
    console.error("PUT /api/admin/classes error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// ─── DELETE /api/admin/classes ───────────────────────────────────────────────
export async function DELETE(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const idStr = request.nextUrl.searchParams.get("id");
    if (!idStr) return errorResponse("Class ID diperlukan", 400);

    const id = parseInt(idStr);
    const cls = await prisma.class.findUnique({ where: { id } });
    if (!cls) return errorResponse("Kelas tidak ditemukan", 404);

    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Unlink students before deleting
      await tx.student.updateMany({ where: { classId: id }, data: { classId: null } });
      await tx.class.delete({ where: { id } });

      await tx.activityLog.create({
        data: {
          userId:   user.id,
          action:   "DELETE",
          entity:   "CLASS",
          entityId: id,
          details:  `Admin menghapus kelas: ${cls.name}`,
        },
      });
    });

    return successResponse(null, "Class deleted successfully");
  } catch (error) {
    console.error("DELETE /api/admin/classes error:", error);
    return errorResponse("Internal server error", 500);
  }
}
