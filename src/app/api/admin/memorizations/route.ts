import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRole, errorResponse, successResponse } from "@/lib/auth-middleware";
import { Prisma, MemorizationType } from "@prisma/client";
import { createMemorization, updateMemorization, deleteMemorization } from "@/services/memorization";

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

// POST - Create new memorization
export async function POST(request: Request) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);
    const body = await request.json();
    const result = await createMemorization(body);
    return successResponse(result, "Memorization created successfully");
  } catch (error) {
    console.error("API /admin/memorizations POST error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// PUT - Update memorization (expects id query param)
export async function PUT(request: Request) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    if (!id) return errorResponse("Missing id", 400);
    const body = await request.json();
    const result = await updateMemorization(id, body);
    return successResponse(result, "Memorization updated successfully");
  } catch (error) {
    console.error("API /admin/memorizations PUT error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// DELETE - Delete memorization (expects id query param)
export async function DELETE(request: Request) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    if (!id) return errorResponse("Missing id", 400);
    const result = await deleteMemorization(id);
    return successResponse(result, "Memorization deleted successfully");
  } catch (error) {
    console.error("API /admin/memorizations DELETE error:", error);
    return errorResponse("Internal server error", 500);
  }
}
