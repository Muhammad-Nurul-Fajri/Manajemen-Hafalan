// src/app/(dashboard)/ustadz/page.tsx
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Users, BookMarked, Activity, CheckCircle, XCircle } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import UstadzDashboardCharts from "@/components/UstadzDashboardCharts";

export const metadata = { title: "Ustadz Dashboard - SIMHAQ" };

export default async function UstadzDashboard() {
  const headersList = await headers();
  const userId = headersList.get("x-user-id");
  if (!userId) redirect("/login");

  const teacher = await prisma.teacher.findUnique({
    where: { userId: parseInt(userId, 10) },
    include: {
      students: true,
      memorizations: {
        where: {
          date: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)) // Today
          }
        },
        include: { student: true, details: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!teacher) return <div>Teacher profile not found.</div>;

  const totalStudents = teacher.students.length;
  const todayMemorizations = teacher.memorizations.length;

  // Retrieve all time memorization counts for charts
  const allMemos = await prisma.memorization.findMany({
    where: { teacherId: teacher.id },
    select: {
      type: true,
      status: true,
    }
  });

  let ziyadahCount = 0;
  let murajaahCount = 0;
  let qiraahCount = 0;
  let passedCount = 0;
  let notPassedCount = 0;

  allMemos.forEach((m) => {
    if (m.type === "ZIYADAH") ziyadahCount++;
    else if (m.type === "MURAJAAH") murajaahCount++;
    else if (m.type === "QIRAAH") qiraahCount++;

    if (m.status === "PASSED") passedCount++;
    else notPassedCount++;
  });

  const typeData = [
    { name: "Ziyadah", jumlah: ziyadahCount },
    { name: "Muraja'ah", jumlah: murajaahCount },
    { name: "Qira'ah", jumlah: qiraahCount },
  ];

  const statusData = [
    { name: "Lulus", jumlah: passedCount },
    { name: "Mengulang", jumlah: notPassedCount },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
          Dashboard Ustadz
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Selamat datang, {teacher.fullName}. Berikut ringkasan aktivitas halaqah Anda hari ini.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl border border-emerald-100 dark:border-emerald-800">
            <Users className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="ml-5">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Santri Binaan</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white">{totalStudents} Santri</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
            <BookMarked className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="ml-5">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Setoran Hari Ini</p>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white">{todayMemorizations} Setoran</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <UstadzDashboardCharts typeData={typeData} statusData={statusData} />

      {/* Recent Activity */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50">
          <h3 className="font-semibold flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
            <Activity className="w-5 h-5 text-emerald-500" /> Setoran Terbaru Hari Ini
          </h3>
        </div>
        <div className="p-6">
          {teacher.memorizations.length > 0 ? (
            <div className="space-y-4">
              {teacher.memorizations.map((m) => (
                <div key={m.id} className="flex items-center gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-100 dark:border-zinc-800 hover:border-emerald-200 transition-colors">
                  {m.status === 'PASSED' ? (
                    <CheckCircle className="w-8 h-8 text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 rounded-full" />
                  ) : (
                    <XCircle className="w-8 h-8 text-rose-500 bg-rose-50 dark:bg-rose-900/20 rounded-full" />
                  )}
                  <div>
                    <h4 className="font-semibold text-zinc-900 dark:text-zinc-100">{m.student.fullName}</h4>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 font-medium mt-0.5">
                      <span className="text-emerald-600 dark:text-emerald-400">{m.type}</span> • {m.details[0]?.surah} (Ayat {m.details[0]?.startVerse}-{m.details[0]?.endVerse})
                    </p>
                    {m.notes && <p className="text-xs text-zinc-500 italic mt-1">&quot;{m.notes}&quot;</p>}
                  </div>
                  <div className="ml-auto text-right">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${m.status === 'PASSED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-400'}`}>
                      {m.status === 'PASSED' ? 'Lulus' : 'Belum Lulus'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
             <EmptyState 
                title="Belum ada setoran hari ini" 
                description="Silakan menuju menu Input Setoran untuk mulai merekam capaian hafalan santri."
                icon={<BookMarked className="w-10 h-10 text-zinc-400" />}
             />
          )}
        </div>
      </div>
    </div>
  );
}
