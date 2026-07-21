// src/services/memorization.ts
import { prisma } from "@/lib/prisma";
import { Prisma, Memorization, MemorizationDetail } from "@prisma/client";

export interface MemorizationsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
}

export async function getMemorizations({ page = 1, limit = 10, search = "", type = "" }: MemorizationsQueryParams) {
  const where: Prisma.MemorizationWhereInput = {};
  if (search) {
    where.student = { fullName: { contains: search, mode: "insensitive" } } as any;
  }
  if (type) {
    where.type = type as any;
  }
  const [memorizations, total] = await Promise.all([
    prisma.memorization.findMany({
      where,
      include: {
        student: { select: { fullName: true, nis: true, class: { select: { name: true } } } },
        teacher: { select: { fullName: true } },
        details: true,
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.memorization.count({ where }),
  ]);
  return { memorizations, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function createMemorization(data: {
  studentId: number;
  teacherId: number;
  type: string;
  date: string; // ISO date
  status: string;
  notes?: string;
  details: { surah: string; surahNumber: number; startVerse: number; endVerse: number; score?: number }[];
}) {
  return await prisma.memorization.create({
    data: {
      studentId: data.studentId,
      teacherId: data.teacherId,
      type: data.type as any,
      date: new Date(data.date),
      status: data.status as any,
      notes: data.notes,
      details: {
        create: data.details.map((d) => ({
          surah: d.surah,
          surahNumber: d.surahNumber,
          startVerse: d.startVerse,
          endVerse: d.endVerse,
          score: d.score,
        })),
      },
    },
    include: { details: true },
  });
}

export async function updateMemorization(id: number, data: {
  studentId?: number;
  teacherId?: number;
  type?: string;
  date?: string;
  status?: string;
  notes?: string;
  details?: { id?: number; surah: string; surahNumber: number; startVerse: number; endVerse: number; score?: number }[];
}) {
  const updateData: any = { ...data };
  if (data.date) updateData.date = new Date(data.date);
  if (data.details) {
    updateData.details = {
      upsert: data.details.map((d) => ({
        where: { id: d.id ?? 0 },
        update: {
          surah: d.surah,
          surahNumber: d.surahNumber,
          startVerse: d.startVerse,
          endVerse: d.endVerse,
          score: d.score,
        },
        create: {
          surah: d.surah,
          surahNumber: d.surahNumber,
          startVerse: d.startVerse,
          endVerse: d.endVerse,
          score: d.score,
        },
      })),
    };
  }
  return await prisma.memorization.update({
    where: { id },
    data: updateData,
    include: { details: true },
  });
}

export async function deleteMemorization(id: number) {
  return await prisma.memorization.delete({ where: { id } });
}
