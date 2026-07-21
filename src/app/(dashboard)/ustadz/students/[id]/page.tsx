"use client";

import { useState, useEffect, use } from "react";
import {
  GraduationCap, BookOpen, Award, ArrowLeft, Plus, Calendar,
  CheckCircle2, Clock, User, Phone, Home, Building2
} from "lucide-react";
import { motion } from "framer-motion";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import toast from "react-hot-toast";
import Link from "next/link";

interface MemorizationDetail {
  id: number;
  surah: string;
  surahNumber: number;
  startVerse: number;
  endVerse: number;
  score: number | null;
  grade: string | null;
}

interface MemorizationLog {
  id: number;
  type: "ZIYADAH" | "MURAJAAH" | "QIRAAH";
  date: string;
  status: string;
  notes: string | null;
  details: MemorizationDetail[];
}

interface StudentDetail {
  id: number;
  nis: string;
  fullName: string;
  gender: string;
  birthPlace: string | null;
  birthDate: string | null;
  address: string | null;
  status: string;
  class: { id: number; name: string } | null;
  teacher: { id: number; fullName: string } | null;
  parent: { id: number; fatherName: string; phone: string | null } | null;
  memorizations: MemorizationLog[];
  stats: {
    totalZiyadah: number;
    totalMurajaah: number;
    totalQiraah: number;
    averageScore: number;
  };
}

export default function UstadzStudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const studentId = resolvedParams.id;

  const [student, setStudent]   = useState<StudentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDetail() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/ustadz/students/${studentId}`);
        const data = await res.json();
        if (data.success) {
          setStudent(data.data);
        } else {
          toast.error(data.message || "Gagal memuat detail santri.");
        }
      } catch {
        toast.error("Terjadi kesalahan server.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchDetail();
  }, [studentId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <CardSkeleton /><CardSkeleton /><CardSkeleton />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-zinc-500">Santri tidak ditemukan.</p>
        <Link href="/ustadz/my-students" className="mt-4 inline-flex items-center gap-2 text-emerald-600 font-semibold hover:underline">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Santri
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/ustadz/my-students"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Santri Binaan
        </Link>
        <Link
          href={`/ustadz/memorizations/new?studentId=${student.id}`}
          className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" /> Input Setoran Baru
        </Link>
      </div>

      {/* Student Profile Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-3xl font-bold font-poppins shrink-0">
            {student.fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <h2 className="text-2xl font-bold font-poppins">{student.fullName}</h2>
              <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm font-medium">
                NIS: {student.nis}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs opacity-90">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <Building2 className="w-4 h-4 text-emerald-200" />
                <span>Kelas: <strong>{student.class?.name || "Belum ada"}</strong></span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <User className="w-4 h-4 text-emerald-200" />
                <span>Wali: <strong>{student.parent?.fatherName || "Belum set"}</strong></span>
              </div>
              {student.parent?.phone && (
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <Phone className="w-4 h-4 text-emerald-200" />
                  <span>Kontak: <strong>{student.parent.phone}</strong></span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <span className="text-xs text-zinc-500 font-medium">Ziyadah</span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{student.stats.totalZiyadah} <span className="text-xs font-normal text-zinc-400">setoran</span></p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <span className="text-xs text-zinc-500 font-medium">Murajaah</span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{student.stats.totalMurajaah} <span className="text-xs font-normal text-zinc-400">setoran</span></p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/40 text-purple-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-xs text-zinc-500 font-medium">Qira'ah</span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{student.stats.totalQiraah} <span className="text-xs font-normal text-zinc-400">setoran</span></p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
            <span className="text-xs text-zinc-500 font-medium">Rata-rata Nilai</span>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{student.stats.averageScore.toFixed(1)} <span className="text-xs font-normal text-zinc-400">/ 100</span></p>
        </motion.div>
      </div>

      {/* Memorization History Logs */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 font-poppins mb-6">
          Riwayat Setoran Hafalan
        </h3>

        {student.memorizations.length === 0 ? (
          <div className="text-center py-8 text-zinc-400 text-sm">
            Belum ada riwayat setoran hafalan untuk santri ini.
          </div>
        ) : (
          <div className="space-y-4">
            {student.memorizations.map((log) => (
              <div key={log.id} className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                      log.type === "ZIYADAH"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                        : log.type === "MURAJAAH"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
                        : "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400"
                    }`}>
                      {log.type}
                    </span>
                    <span className="text-xs text-zinc-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(log.date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                    log.status === "PASSED" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  }`}>
                    {log.status === "PASSED" ? "Lulus" : "Mengulang"}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-2">
                  {log.details.map((d) => (
                    <div key={d.id} className="flex items-center justify-between text-sm bg-white dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                      <div>
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{d.surah}</span>
                        <span className="text-xs text-zinc-500 ml-2">(Ayat {d.startVerse} - {d.endVerse})</span>
                      </div>
                      <div className="flex items-center gap-3">
                        {d.score !== null && (
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                            Nilai: {d.score}
                          </span>
                        )}
                        {d.grade && (
                          <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium px-2 py-0.5 rounded-md">
                            {d.grade}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {log.notes && (
                  <p className="text-xs text-zinc-500 italic bg-amber-50/50 dark:bg-amber-950/20 p-2.5 rounded-xl border border-amber-100 dark:border-amber-900/30">
                    Catatan: {log.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
