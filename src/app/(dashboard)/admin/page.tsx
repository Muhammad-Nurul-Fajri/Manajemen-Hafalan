"use client";

import { useAuthStore, AuthState } from "@/store/auth-store";
import { Users, GraduationCap, BookOpen, Clock, Activity, ArrowUpRight, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

interface DashboardStats {
  totalTeachers: number;
  totalStudents: number;
  todayMemorizations: number;
  notMemorized: number;
}

interface ActivityItem {
  id: number;
  userId: number | null;
  action: string;
  entity: string;
  entityId: number | null;
  details: string | null;
  createdAt: string;
  user: {
    name: string;
    avatar: string | null;
    role: {
      name: string;
    };
  };
}

interface DashboardData {
  stats: DashboardStats;
  recentActivity: ActivityItem[];
}

export default function AdminDashboard() {
  const user = useAuthStore((state: AuthState) => state.user);
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(res => res.json())
      .then(res => {
        if (res.success) {
          setData(res.data);
        } else {
          toast.error("Gagal mengambil data dashboard");
        }
      })
      .catch(() => toast.error("Koneksi bermasalah"))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <CardSkeleton /><CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
      </div>
    );
  }

  const stats = [
    { name: "Total Ustadz", value: data?.stats?.totalTeachers || 0, icon: Users, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { name: "Total Santri", value: data?.stats?.totalStudents || 0, icon: GraduationCap, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
    { name: "Setoran Hari Ini", value: data?.stats?.todayMemorizations || 0, icon: BookOpen, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
    { name: "Belum Setor", value: data?.stats?.notMemorized || 0, icon: Clock, color: "text-rose-500", bg: "bg-rose-50 dark:bg-rose-900/20" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Assalamu&apos;alaikum, {user?.name || "Admin"}
        </h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Berikut adalah ringkasan aktivitas hafalan di pondok pesantren hari ini.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`rounded-xl p-3 ${stat.bg}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} aria-hidden="true" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="truncate text-sm font-medium text-zinc-500 dark:text-zinc-400">{stat.name}</dt>
                    <dd>
                      <div className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{stat.value}</div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col"
        >
          <div className="border-b border-zinc-200 dark:border-zinc-800 px-6 py-4 flex items-center justify-between">
            <h3 className="text-base font-semibold leading-6 text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-500" />
              Aktivitas Terbaru
            </h3>
          </div>
          <div className="p-6 flex-1 overflow-y-auto">
            <div className="flow-root">
              <ul role="list" className="-mb-8">
                {data?.recentActivity?.map((activity: ActivityItem, itemIdx: number) => (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {itemIdx !== data.recentActivity.length - 1 ? (
                        <span className="absolute left-5 top-5 -ml-px h-full w-0.5 bg-zinc-200 dark:bg-zinc-800" aria-hidden="true" />
                      ) : null}
                      <div className="relative flex items-start space-x-3">
                        <div className="relative">
                          {activity.user.avatar ? (
                             <img className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 ring-8 ring-white dark:ring-black object-cover" src={activity.user.avatar} alt="" />
                          ) : (
                             <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-white dark:ring-black font-bold">
                                {activity.user.name.charAt(0)}
                             </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div>
                            <div className="text-sm">
                              <span className="font-medium text-zinc-900 dark:text-zinc-100">{activity.user.name}</span>
                              <span className="text-zinc-500 dark:text-zinc-400 mx-1">{activity.action === "CREATE" ? "menambahkan" : activity.action === "UPDATE" ? "memperbarui" : activity.action === "LOGIN" ? "telah masuk ke sistem" : "melakukan aktivitas"}</span>
                              <span className="font-medium text-emerald-600 dark:text-emerald-400">{activity.entity}</span>
                            </div>
                            <p className="mt-0.5 text-xs text-zinc-500">{formatDate(activity.createdAt)}</p>
                          </div>
                          {activity.details && (
                            <div className="mt-2 text-sm text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-950/50 rounded-lg p-3 border border-zinc-100 dark:border-zinc-800">
                              <p>{activity.details}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions / Notice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-sm overflow-hidden text-white"
        >
          <div className="px-6 py-8 sm:p-10 text-center">
            <h3 className="text-2xl font-bold font-poppins mb-2">Pantau Hafalan Santri</h3>
            <p className="text-emerald-100 mb-8 max-w-sm mx-auto">
              Kelola data ustadz, santri, dan laporan hafalan dalam satu tempat yang terintegrasi.
            </p>
            
            <div className="grid grid-cols-2 gap-4">
              <button className="bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-colors py-3 px-4 rounded-xl font-medium text-white flex items-center justify-center gap-2">
                <Users className="h-5 w-5" />
                Tambah Santri
              </button>
              <button className="bg-white text-emerald-600 hover:bg-zinc-50 transition-colors py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 shadow-sm">
                <FileText className="h-5 w-5" />
                Cetak Laporan
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
