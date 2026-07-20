import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { BookOpen, CheckCircle, XCircle } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "Perkembangan Anak - SIMHAQ" };

export default async function ChildProgressPage() {
  const headersList = await headers();
  const userId = headersList.get("x-user-id");
  if (!userId) redirect("/login");

  const parent = await prisma.parent.findUnique({
    where: { userId: parseInt(userId, 10) },
    include: {
      students: {
        include: {
          memorizations: {
            orderBy: { date: 'desc' },
            include: { details: true, teacher: true }
          }
        }
      }
    }
  });

  if (!parent) return <div>Profil tidak ditemukan.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
          Detail Perkembangan Hafalan
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Riwayat lengkap setoran hafalan ananda.
        </p>
      </div>

      {parent.students.length === 0 ? (
        <EmptyState title="Belum ada data anak" description="Hubungi admin untuk menautkan data ananda." />
      ) : (
        <div className="space-y-8">
          {parent.students.map(student => (
            <div key={student.id} className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-6 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                {student.fullName}
              </h3>
              
              {student.memorizations.length > 0 ? (
                <div className="space-y-4">
                  {student.memorizations.map(m => (
                    <div key={m.id} className="flex gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 hover:border-emerald-200 transition-colors">
                      {m.status === 'PASSED' ? (
                         <CheckCircle className="w-8 h-8 text-emerald-500" />
                      ) : (
                         <XCircle className="w-8 h-8 text-rose-500" />
                      )}
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {m.details[0]?.surah} (Ayat {m.details[0]?.startVerse}-{m.details[0]?.endVerse})
                            </h4>
                            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-2">
                              <span className="bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded">{m.type}</span>
                              {m.details[0]?.grade && (
                                <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded">
                                  Nilai: {m.details[0].score} ({m.details[0].grade})
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="text-right hidden sm:block">
                            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                              {new Date(m.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                            <p className="text-xs text-zinc-500 mt-1">
                              Disimak oleh: {m.teacher?.fullName}
                            </p>
                          </div>
                        </div>
                        {m.notes && (
                          <div className="mt-4 p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 italic">
                              &quot;{m.notes}&quot;
                            </p>
                          </div>
                        )}
                        
                        {/* Mobile date view */}
                        <div className="mt-4 sm:hidden flex justify-between items-center text-xs text-zinc-500 border-t border-zinc-200 dark:border-zinc-800 pt-2">
                           <span>{new Date(m.date).toLocaleDateString('id-ID')}</span>
                           <span>Oleh: {m.teacher?.fullName}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState 
                  title="Belum ada riwayat"
                  description="Belum ada setoran hafalan yang tercatat untuk ananda."
                  icon={<BookOpen className="w-10 h-10 text-zinc-400" />}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
