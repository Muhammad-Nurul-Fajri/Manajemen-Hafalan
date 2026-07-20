import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { UserCircle, Activity, CheckCircle, XCircle } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "Parent Dashboard - SIMHAQ" };

export default async function ParentDashboard() {
  const headersList = await headers();
  const userId = headersList.get("x-user-id");
  if (!userId) redirect("/login");

  const parent = await prisma.parent.findUnique({
    where: { userId: parseInt(userId, 10) },
    include: {
      students: {
        include: {
          class: true,
          memorizations: {
            take: 3,
            orderBy: { date: 'desc' },
            include: { details: true }
          }
        }
      }
    }
  });

  if (!parent) return <div>Profil Orang Tua tidak ditemukan.</div>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
          Dashboard Orang Tua
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Assalamu&apos;alaikum, Bapak/Ibu {parent.fatherName}. Pantau perkembangan hafalan ananda di sini.
        </p>
      </div>

      {parent.students.length === 0 ? (
        <EmptyState 
          title="Belum ada data anak"
          description="Silakan hubungi administrator pondok pesantren untuk menautkan data ananda dengan akun Anda."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {parent.students.map(student => (
            <div key={student.id} className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-8 text-white relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10">
                  <UserCircle className="w-48 h-48 -mb-12 -mr-12" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold font-poppins">{student.fullName}</h3>
                  <p className="text-emerald-100 mt-1">{student.nis} • {student.class?.name || "Belum ada kelas"}</p>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-500" /> Setoran Terbaru Ananda
                </h4>
                
                {student.memorizations.length > 0 ? (
                  <div className="space-y-4 flex-1">
                    {student.memorizations.map(m => (
                      <div key={m.id} className="flex items-start gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800">
                        {m.status === 'PASSED' ? (
                           <CheckCircle className="w-6 h-6 mt-0.5 text-emerald-500" />
                        ) : (
                           <XCircle className="w-6 h-6 mt-0.5 text-rose-500" />
                        )}
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                              {m.details[0]?.surah} (Ayat {m.details[0]?.startVerse}-{m.details[0]?.endVerse})
                            </span>
                            <span className="text-xs font-medium text-zinc-500">
                              {new Date(m.date).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded">
                              {m.type}
                            </span>
                            {m.details[0]?.grade && (
                              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 px-2 py-0.5 rounded">
                                Nilai: {m.details[0].score} ({m.details[0].grade})
                              </span>
                            )}
                          </div>
                          {m.notes && <p className="text-xs text-zinc-500 italic mt-2">Catatan Ustadz: &quot;{m.notes}&quot;</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1">
                    <p className="text-sm text-zinc-500">Belum ada setoran tercatat.</p>
                  </div>
                )}
                
                <a href="/parent/child-progress" className="mt-6 block w-full text-center py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-sm font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
                  Lihat Selengkapnya
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
