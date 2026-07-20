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
            { nip: { contains: search } },
            { user: { email: { contains: search } } },
          ],
        }
      : {};

    const [teachers, total] = await Promise.all([
      prisma.teacher.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, isActive: true } },
          _count: { select: { students: true, classes: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.teacher.count({ where }),
    ]);

    return successResponse(teachers, "Teachers retrieved", {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("GET /api/admin/teachers error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const data = await request.json();
    const { email, password, fullName, nip, gender, phone, address } = data;

    if (!email || !password || !fullName || !gender) {
      return errorResponse("Missing required fields (email, password, fullName, gender)", 400);
    }

    // Check for duplicate email
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return errorResponse("Email sudah terdaftar", 409);

    const hashedPassword = await bcrypt.hash(password, 10);

    const ustadzRole = await prisma.role.findFirst({ where: { name: "USTADZ" } });
    if (!ustadzRole) return errorResponse("Role USTADZ not found", 500);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const newUser = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          name: fullName,
          roleId: ustadzRole.id,
          isActive: true,
        },
      });

      const teacher = await tx.teacher.create({
        data: {
          userId: newUser.id,
          fullName,
          nip: nip || null,
          gender,
          phone: phone || null,
          address: address || null,
        },
        include: {
          user: { select: { id: true, email: true, isActive: true } },
        },
      });

      await tx.activityLog.create({
        data: {
          userId: user.id,
          action: "CREATE",
          entity: "TEACHER",
          entityId: teacher.id,
          details: `Admin menambahkan ustadz baru: ${fullName}`,
        },
      });

      return teacher;
    });

    return successResponse(result, "Teacher created successfully");
  } catch (error) {
    console.error("POST /api/admin/teachers error:", error);
    return errorResponse("Internal server error", 500);
  }
}
