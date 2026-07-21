import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRole, errorResponse, successResponse } from "@/lib/auth-middleware";
import { Prisma } from "@prisma/client";

// ─── GET /api/admin/rooms ────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const { searchParams } = request.nextUrl;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const search = searchParams.get("search") || "";

    const where: Prisma.RoomWhereInput = search
      ? { name: { contains: search } }
      : {};

    const [rooms, total] = await Promise.all([
      prisma.room.findMany({
        where,
        include: { _count: { select: { classes: true } } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { name: "asc" },
      }),
      prisma.room.count({ where }),
    ]);

    return successResponse(rooms, "Rooms retrieved", {
      page, limit, total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("GET /api/admin/rooms error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// ─── POST /api/admin/rooms ───────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const { name, description } = await request.json();
    if (!name) return errorResponse("Nama kamar wajib diisi", 400);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const room = await tx.room.create({
        data: { name, description: description || null },
        include: { _count: { select: { classes: true } } },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          action: "CREATE",
          entity: "ROOM",
          entityId: room.id,
          details: `Admin membuat kamar baru: ${name}`,
        },
      });
      return room;
    });

    return successResponse(result, "Room created successfully");
  } catch (error) {
    console.error("POST /api/admin/rooms error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// ─── PUT /api/admin/rooms ────────────────────────────────────────────────────
export async function PUT(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const { id, name, description } = await request.json();
    if (!id || !name) return errorResponse("ID dan nama kamar wajib diisi", 400);

    const existing = await prisma.room.findUnique({ where: { id: parseInt(id) } });
    if (!existing) return errorResponse("Kamar tidak ditemukan", 404);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const room = await tx.room.update({
        where: { id: parseInt(id) },
        data: { name, description: description || null },
        include: { _count: { select: { classes: true } } },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          action: "UPDATE",
          entity: "ROOM",
          entityId: room.id,
          details: `Admin memperbarui kamar: ${name}`,
        },
      });
      return room;
    });

    return successResponse(result, "Room updated successfully");
  } catch (error) {
    console.error("PUT /api/admin/rooms error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// ─── DELETE /api/admin/rooms ─────────────────────────────────────────────────
export async function DELETE(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const idStr = request.nextUrl.searchParams.get("id");
    if (!idStr) return errorResponse("Room ID diperlukan", 400);

    const id = parseInt(idStr);
    const room = await prisma.room.findUnique({ where: { id } });
    if (!room) return errorResponse("Kamar tidak ditemukan", 404);

    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Unlink classes before deleting the room
      await tx.class.updateMany({ where: { roomId: id }, data: { roomId: null } });
      await tx.room.delete({ where: { id } });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          action: "DELETE",
          entity: "ROOM",
          entityId: id,
          details: `Admin menghapus kamar: ${room.name}`,
        },
      });
    });

    return successResponse(null, "Room deleted successfully");
  } catch (error) {
    console.error("DELETE /api/admin/rooms error:", error);
    return errorResponse("Internal server error", 500);
  }
}
