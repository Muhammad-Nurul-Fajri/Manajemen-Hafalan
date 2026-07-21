import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRole, errorResponse, successResponse } from "@/lib/auth-middleware";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

// ─── GET /api/admin/parents ──────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const { searchParams } = request.nextUrl;
    const page   = parseInt(searchParams.get("page")  || "1");
    const limit  = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";

    const where: Prisma.ParentWhereInput = search
      ? {
          OR: [
            { fatherName: { contains: search } },
            { user: { email: { contains: search } } },
          ],
        }
      : {};

    const [parents, total] = await Promise.all([
      prisma.parent.findMany({
        where,
        include: {
          user:     { select: { id: true, email: true, isActive: true } },
          students: { select: { id: true, fullName: true } },
        },
        skip:    (page - 1) * limit,
        take:    limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.parent.count({ where }),
    ]);

    return successResponse(parents, "Parents retrieved", {
      page, limit, total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("GET /api/admin/parents error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// ─── POST /api/admin/parents ─────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const { email, password, fatherName, motherName, phone, address } = await request.json();
    if (!email || !password || !fatherName) {
      return errorResponse("Email, password, dan nama ayah wajib diisi", 400);
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return errorResponse("Email sudah terdaftar", 409);

    const parentRole = await prisma.role.findFirst({ where: { name: "PARENT" } });
    if (!parentRole) return errorResponse("Role PARENT tidak ditemukan", 500);

    const hashed = await bcrypt.hash(password, 10);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const newUser = await tx.user.create({
        data: { email, password: hashed, name: fatherName, roleId: parentRole.id },
      });

      const parent = await tx.parent.create({
        data: {
          userId:     newUser.id,
          fatherName,
          motherName: motherName || null,
          phone:      phone      || null,
          address:    address    || null,
        },
        include: {
          user:     { select: { id: true, email: true, isActive: true } },
          students: { select: { id: true, fullName: true } },
        },
      });

      await tx.activityLog.create({
        data: {
          userId:   user.id,
          action:   "CREATE",
          entity:   "PARENT",
          entityId: parent.id,
          details:  `Admin menambahkan wali santri baru: ${fatherName}`,
        },
      });

      return parent;
    });

    return successResponse(result, "Parent created successfully");
  } catch (error) {
    console.error("POST /api/admin/parents error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// ─── PUT /api/admin/parents ──────────────────────────────────────────────────
export async function PUT(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const { id, email, password, fatherName, motherName, phone, address, isActive } = await request.json();
    if (!id || !email || !fatherName) {
      return errorResponse("ID, email, dan nama ayah wajib diisi", 400);
    }

    const parent = await prisma.parent.findUnique({
      where: { id: parseInt(id) },
      include: { user: true },
    });
    if (!parent) return errorResponse("Wali tidak ditemukan", 404);

    const duplicate = await prisma.user.findFirst({
      where: { email, id: { not: parent.userId } },
    });
    if (duplicate) return errorResponse("Email sudah terdaftar pada pengguna lain", 409);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const userUpdate: Record<string, unknown> = {
        email,
        name:     fatherName,
        isActive: isActive === undefined ? true : Boolean(isActive),
      };
      if (password) userUpdate.password = await bcrypt.hash(password, 10);

      await tx.user.update({ where: { id: parent.userId }, data: userUpdate });

      const updated = await tx.parent.update({
        where: { id: parent.id },
        data: {
          fatherName,
          motherName: motherName || null,
          phone:      phone      || null,
          address:    address    || null,
        },
        include: {
          user:     { select: { id: true, email: true, isActive: true } },
          students: { select: { id: true, fullName: true } },
        },
      });

      await tx.activityLog.create({
        data: {
          userId:   user.id,
          action:   "UPDATE",
          entity:   "PARENT",
          entityId: parent.id,
          details:  `Admin memperbarui wali: ${fatherName}`,
        },
      });

      return updated;
    });

    return successResponse(result, "Parent updated successfully");
  } catch (error) {
    console.error("PUT /api/admin/parents error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// ─── DELETE /api/admin/parents ───────────────────────────────────────────────
export async function DELETE(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const idStr = request.nextUrl.searchParams.get("id");
    if (!idStr) return errorResponse("Parent ID diperlukan", 400);

    const id = parseInt(idStr);
    const parent = await prisma.parent.findUnique({ where: { id } });
    if (!parent) return errorResponse("Wali tidak ditemukan", 404);

    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Unlink students before deleting
      await tx.student.updateMany({ where: { parentId: id }, data: { parentId: null } });
      await tx.user.delete({ where: { id: parent.userId } });

      await tx.activityLog.create({
        data: {
          userId:   user.id,
          action:   "DELETE",
          entity:   "PARENT",
          entityId: id,
          details:  `Admin menghapus wali santri: ${parent.fatherName}`,
        },
      });
    });

    return successResponse(null, "Parent deleted successfully");
  } catch (error) {
    console.error("DELETE /api/admin/parents error:", error);
    return errorResponse("Internal server error", 500);
  }
}
