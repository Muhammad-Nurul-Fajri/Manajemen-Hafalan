import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Users, BookMarked, Activity } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import Link from "next/link";

export const metadata = { title: "Santri Binaan - SIMHAQ" };

export default async function UstadzMyStudentsPage() {
  const headersList = await headers();
  const userId = headersList.get("x-user-id");
  if (!userId) redirect("/login");

  const teacher = await prisma.teacher.findUnique({
    where: { userId: parseInt(userId, 10) },
    include: {
      students: {
        include: {
          class: true,
          _count: {
            select: { memorizations: true }
          }
        },
        orderBy: { fullName: 'asc' }
      }
    }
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

      {teacher.students.length === 0 ? (
        <EmptyState 
          title="Belum ada santri binaan" 
          description="Anda belum ditugaskan untuk membimbing santri manapun. Silakan hubungi admin."
          icon={<Users className="w-10 h-10 text-zinc-400" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teacher.students.map(student => (
            <div key={student.id} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col hover:border-emerald-200 transition-colors">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-lg">
                  {student.fullName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 dark:text-zinc-100">{student.fullName}</h3>
                  <p className="text-xs text-zinc-500">{student.nis} • {student.class?.name || "Belum ada kelas"}</p>
                </div>
              </div>
              
              <div className="mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <BookMarked className="w-4 h-4 text-blue-500" />
                  <span>{student._count.memorizations} Setoran</span>
                </div>
                <div className="flex items-center gap-2">
                  <Link 
                    href={`/ustadz/students/${student.id}`}
                    className="text-xs font-medium bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Detail
                  </Link>
                  <Link 
                    href={`/ustadz/add-memorization?studentId=${student.id}`}
                    className="text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Activity className="w-3 h-3" /> Input Setoran
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
