import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import UstadzMyStudentsClient from "@/components/UstadzMyStudentsClient";

export const metadata = { title: "Santri Binaan - SIMHAQ" };

export default async function UstadzMyStudentsPage() {
  const headersList = await headers();
  const userId = headersList.get("x-user-id");
  if (!userId) redirect("/login");

  const teacher = await prisma.teacher.findUnique({
    where: { userId: parseInt(userId, 10) },
    include: {
      students: {
        select: {
          id: true,
          nis: true,
          fullName: true,
          gender: true,
          status: true,
          class: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: { memorizations: true },
          },
        },
        orderBy: { fullName: "asc" },
      },
    },
  });

  if (!teacher) return <div>Teacher profile not found.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
          Santri Binaan
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Daftar seluruh santri yang berada di bawah bimbingan Anda.
        </p>
      </div>

      <UstadzMyStudentsClient students={teacher.students} />
    </div>
  );
}
