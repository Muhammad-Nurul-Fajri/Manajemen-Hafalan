"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { QURAN_SURAHS } from "@/lib/quran-data";
import { Loader2, Save, BookOpen } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CardSkeleton } from "@/components/shared/loading-skeleton";

const formSchema = z.object({
  studentId: z.string().min(1, "Pilih santri terlebih dahulu"),
  type: z.enum(["ZIYADAH", "MURAJAAH", "QIRAAH"]),
  surah: z.string().min(1, "Pilih surah"),
  startVerse: z.coerce.number().min(1, "Ayat tidak valid"),
  endVerse: z.coerce.number().min(1, "Ayat tidak valid"),
  status: z.enum(["PASSED", "NOT_PASSED"]),
  score: z.coerce.number().min(0).max(100).optional(),
  notes: z.string().optional(),
});

interface StudentOption {
  id: number;
  nis: string;
  fullName: string;
}

type FormValues = z.infer<typeof formSchema>;

export default function AddMemorizationPage() {
  const router = useRouter();
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      studentId: "",
      type: "ZIYADAH",
      surah: "",
      startVerse: 1,
      endVerse: 1,
      status: "PASSED",
      score: 0,
      notes: ""
    }
  });

  const selectedType = form.watch("type");

  useEffect(() => {
    fetch("/api/ustadz/students")
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStudents(data.data);
        } else {
          toast.error("Gagal mengambil data santri.");
        }
      })
      .catch(() => toast.error("Koneksi bermasalah."))
      .finally(() => setIsLoadingStudents(false));
  }, []);

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/ustadz/memorizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Setoran berhasil disimpan!");
        router.push("/ustadz");
      } else {
        toast.error(result.message || "Gagal menyimpan setoran.");
      }
    } catch {
      toast.error("Terjadi kesalahan server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingStudents) {
    return (
      <div className="max-w-2xl mx-auto mt-8 space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 md:p-8 text-white shadow-lg shadow-emerald-500/20">
        <h2 className="text-2xl md:text-3xl font-bold font-poppins flex items-center gap-3">
          <BookOpen className="w-8 h-8" />
          Input Setoran Hafalan
        </h2>
        <p className="mt-2 text-emerald-50 max-w-lg">
          Rekam capaian setoran Ziyadah, Murajaah, atau Qira&apos;ah santri binaan Anda dengan teliti.
        </p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm p-6 md:p-8"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Student Selection */}
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Pilih Santri</label>
              <select 
                {...form.register("studentId")}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
              >
                <option value="">-- Pilih Santri --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.fullName} ({s.nis})</option>
                ))}
              </select>
              {form.formState.errors.studentId && <p className="text-red-500 text-xs">{form.formState.errors.studentId.message}</p>}
            </div>

            {/* Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Jenis Setoran</label>
              <select 
                {...form.register("type")}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
              >
                <option value="ZIYADAH">Ziyadah (Hafalan Baru)</option>
                <option value="MURAJAAH">Murajaah (Hafalan Lama)</option>
                <option value="QIRAAH">Qira&apos;ah (Membaca)</option>
              </select>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Status Setoran</label>
              <select 
                {...form.register("status")}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
              >
                <option value="PASSED">Lulus (Lancar)</option>
                <option value="NOT_PASSED">Belum Lulus (Perlu diulang)</option>
              </select>
            </div>

            {/* Surah */}
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Surah</label>
              <select 
                {...form.register("surah")}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
              >
                <option value="">-- Pilih Surah --</option>
                {QURAN_SURAHS.map(s => (
                  <option key={s.number} value={s.name}>{s.number}. {s.name} ({s.arabic})</option>
                ))}
              </select>
              {form.formState.errors.surah && <p className="text-red-500 text-xs">{form.formState.errors.surah.message}</p>}
            </div>

            {/* Start Verse */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Mulai Ayat</label>
              <input 
                type="number"
                {...form.register("startVerse")}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
              />
              {form.formState.errors.startVerse && <p className="text-red-500 text-xs">{form.formState.errors.startVerse.message}</p>}
            </div>

            {/* End Verse */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Sampai Ayat</label>
              <input 
                type="number"
                {...form.register("endVerse")}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
              />
              {form.formState.errors.endVerse && <p className="text-red-500 text-xs">{form.formState.errors.endVerse.message}</p>}
            </div>

            {selectedType === "QIRAAH" && (
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Nilai (0-100)</label>
                <input 
                  type="number"
                  {...form.register("score")}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
                />
              </div>
            )}

            {/* Notes */}
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Catatan Ustadz (Opsional)</label>
              <textarea 
                {...form.register("notes")}
                rows={3}
                placeholder="Misal: Makhraj perlu diperbaiki di huruf Dho..."
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 resize-none"
              ></textarea>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end border-t border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => router.back()}
              className="mr-4 px-6 py-2.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 font-medium transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-2.5 rounded-xl font-medium shadow-sm shadow-emerald-500/20 flex items-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Menyimpan...</>
              ) : (
                <><Save className="w-5 h-5" /> Simpan Setoran</>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
