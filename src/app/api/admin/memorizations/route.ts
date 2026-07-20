import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRole, errorResponse, successResponse } from "@/lib/auth-middleware";
import { Prisma, MemorizationType } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const type = searchParams.get("type") || "";
    
    const where: Prisma.MemorizationWhereInput = {};
    if (search) {
      where.student = { fullName: { contains: search } };
    }
    if (type) {
      where.type = type as MemorizationType;
    }

    const [memorizations, total] = await Promise.all([
      prisma.memorization.findMany({
        where,
        include: {
          student: { select: { fullName: true, nis: true, class: { select: { name: true } } } },
          teacher: { select: { fullName: true } },
          details: true
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.memorization.count({ where })
    ]);

    return successResponse(memorizations, "Memorizations retrieved successfully", {
      page, 
      limit, 
      total, 
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error("API /admin/memorizations GET error:", error);
    return errorResponse("Internal server error", 500);
  }
}
