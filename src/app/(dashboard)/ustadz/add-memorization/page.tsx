"use client";

import { useState, useEffect, Suspense, useCallback } from "react";
import { QURAN_SURAHS } from "@/lib/quran-data";
import { Loader2, Save, BookOpen, Plus, Trash2, ArrowLeft, Calendar, User, Award, CheckCircle2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import Link from "next/link";

interface StudentOption {
  id: number;
  nis: string;
  fullName: string;
}

interface SetoranItem {
  type: "ZIYADAH" | "MURAJAAH" | "QIRAAH";
  surah: string;
  startVerse: number;
  endVerse: number;
  status: "PASSED" | "NOT_PASSED";
  score: string; // Keep as string for editable inputs
  notes: string;
}

const DEFAULT_ITEM = (): SetoranItem => ({
  type: "ZIYADAH",
  surah: "",
  startVerse: 1,
  endVerse: 1,
  status: "PASSED",
  score: "",
  notes: "",
});

function AddMemorizationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStudentId = searchParams.get("studentId") || "";

  const [students, setStudents] = useState<StudentOption[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [studentId, setStudentId] = useState(initialStudentId);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [items, setItems] = useState<SetoranItem[]>([DEFAULT_ITEM()]);

  useEffect(() => {
    fetch("/api/ustadz/students")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStudents(data.data);
        } else {
          toast.error("Gagal mengambil data santri.");
        }
      })
      .catch(() => toast.error("Koneksi bermasalah."))
      .finally(() => setIsLoadingStudents(false));
  }, []);

  const handleAddItem = () => {
    setItems((prev) => [...prev, DEFAULT_ITEM()]);
    toast.success("Baris setoran ditambahkan.");
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      toast.error("Minimal harus menginputkan 1 setoran.");
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== index));
    toast.success("Baris setoran dihapus.");
  };

  const updateItem = (index: number, key: keyof SetoranItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );
  };

  const getGradeLabel = (scoreStr: string) => {
    const score = Number(scoreStr);
    if (isNaN(score) || scoreStr === "") return "";
    if (score >= 90 && score <= 100) return "Mumtaz (Very Satisfactory / Special): Score 90 - 100. The reading is very fluent, perfect, and has almost no errors or only has 1 minor error.";
    if (score >= 80 && score < 90) return "Jayyid Jiddan (Very Good): Score 80 - 89. The reading is fluent and good, but there are a few errors (around 2 - 3 errors) in the tajwid or makhraj.";
    if (score >= 70 && score < 80) return "Jayyid (Good): Score 70 - 79. The reading is good but there are still several errors (around 4 errors) that need to be corrected.";
    return "Maqbul / Kurang (<70)";
  };

  const getGradeBadgeColor = (scoreStr: string) => {
    const score = Number(scoreStr);
    if (isNaN(score) || scoreStr === "") return "bg-zinc-100 text-zinc-600";
    if (score >= 90) return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400";
    if (score >= 80) return "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400";
    if (score >= 70) return "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400";
    return "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-400";
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) {
      toast.error("Pilih santri terlebih dahulu.");
      return;
    }

    // Validations
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.surah) {
        toast.error(`Pilih surah pada setoran #${i + 1}.`);
        return;
      }
      if (item.startVerse <= 0 || item.endVerse <= 0) {
        toast.error(`Nomor ayat tidak valid pada setoran #${i + 1}.`);
        return;
      }
      if (item.startVerse > item.endVerse) {
        toast.error(`Mulai ayat tidak boleh lebih besar dari sampai ayat pada setoran #${i + 1}.`);
        return;
      }
      if (item.type === "QIRAAH") {
        const scoreVal = Number(item.score);
        if (item.score === "" || isNaN(scoreVal) || scoreVal < 0 || scoreVal > 100) {
          toast.error(`Nilai harus di antara 0 - 100 untuk Qira'ah pada setoran #${i + 1}.`);
          return;
        }
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        studentId,
        date,
        items: items.map((it) => ({
          ...it,
          startVerse: Number(it.startVerse),
          endVerse: Number(it.endVerse),
          score: it.type === "QIRAAH" ? Number(it.score) : undefined,
        })),
      };

      const res = await fetch("/api/ustadz/memorizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`Berhasil menyimpan ${items.length} setoran!`);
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
      <div className="max-w-4xl mx-auto space-y-6">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar Navigation */}
      <div className="flex items-center">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 transition-colors"
        >
          <ArrowLeft className="w-4.5 h-4.5" /> Kembali
        </button>
      </div>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex items-center gap-4">
        <div className="bg-white/10 p-3.5 rounded-2xl border border-white/20">
          <BookOpen className="w-8 h-8 text-emerald-100" />
        </div>
        <div>
          <h2 className="text-2xl font-bold font-poppins">Input Setoran Halaqah</h2>
          <p className="mt-1 text-sm text-emerald-50 max-w-xl">
            Inputkan beberapa capaian Ziyadah, Murajaah, atau Qira'ah santri secara bersamaan dalam bentuk daftar yang dinamis.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        {/* Student & Date Picker Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                <User className="w-4 h-4 text-zinc-400" /> Pilih Santri <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm"
              >
                <option value="">-- Pilih Santri Binaan --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.nis})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-zinc-400" /> Tanggal Setoran
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Setoran List Container */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 font-poppins">Daftar Setoran</h3>
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/80 px-3 py-1.5 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-950/80 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Baris
            </button>
          </div>

          <AnimatePresence initial={false}>
            {items.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4 relative"
              >
                {/* Row Header */}
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Setoran #{index + 1}
                  </span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="p-1.5 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      title="Hapus baris"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Form Inputs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Type */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                      Jenis Setoran
                    </label>
                    <select
                      value={item.type}
                      onChange={(e) => updateItem(index, "type", e.target.value as "ZIYADAH")}
                      className="w-full px-4.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="ZIYADAH">Ziyadah</option>
                      <option value="MURAJAAH">Murajaah</option>
                      <option value="QIRAAH">Qira'ah</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                      Status Kelancaran
                    </label>
                    <select
                      value={item.status}
                      onChange={(e) => updateItem(index, "status", e.target.value as "PASSED")}
                      className="w-full px-4.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="PASSED">Lulus (Lancar)</option>
                      <option value="NOT_PASSED">Belum Lulus (Mengulang)</option>
                    </select>
                  </div>

                  {/* Qira'ah Score */}
                  {item.type === "QIRAAH" ? (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                        Nilai (0-100)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        required
                        value={item.score}
                        onChange={(e) => updateItem(index, "score", e.target.value)}
                        placeholder="Masukkan nilai"
                        className="w-full px-4.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center pt-6 text-xs text-zinc-400 gap-1.5 italic bg-zinc-50/50 dark:bg-zinc-950/20 px-4 py-2.5 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800">
                      <AlertCircle className="w-4 h-4 shrink-0 text-zinc-400" />
                      <span>Nilai skor hanya berlaku untuk jenis Qira'ah</span>
                    </div>
                  )}

                  {/* Surah Selector */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                      Surah
                    </label>
                    <select
                      value={item.surah}
                      onChange={(e) => updateItem(index, "surah", e.target.value)}
                      className="w-full px-4.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">-- Pilih Surah --</option>
                      {QURAN_SURAHS.map((s) => (
                        <option key={s.number} value={s.name}>
                          {s.number}. {s.name} ({s.arabic}) - {s.verses} Ayat
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Verse Range */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                        Mulai Ayat
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={item.startVerse}
                        onChange={(e) => updateItem(index, "startVerse", Number(e.target.value))}
                        className="w-full px-4.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                        Sampai Ayat
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={item.endVerse}
                        onChange={(e) => updateItem(index, "endVerse", Number(e.target.value))}
                        className="w-full px-4.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Score Grade Label if Qira'ah and Score entered */}
                {item.type === "QIRAAH" && item.score !== "" && (
                  <div className="flex items-center gap-2.5 mt-2">
                    <span className="text-xs text-zinc-500 font-medium">Predikat Kelulusan:</span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${getGradeBadgeColor(item.score)}`}>
                      {getGradeLabel(item.score)}
                    </span>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                    Catatan Pembimbing (Opsional)
                  </label>
                  <textarea
                    rows={2}
                    value={item.notes}
                    onChange={(e) => updateItem(index, "notes", e.target.value)}
                    placeholder="Makhraj tajwid perlu dirapikan di ayat terakhir..."
                    className="w-full px-4.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500 resize-none"
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Submit Actions */}
        <div className="flex justify-end gap-3 pt-6 border-t border-zinc-200 dark:border-zinc-800">
          <Link
            href="/ustadz"
            className="px-6 py-2.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 font-medium transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-emerald-500/20 flex items-center gap-2 disabled:opacity-75 transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Simpan Semua Setoran
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AddMemorizationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        </div>
      }
    >
      <AddMemorizationForm />
    </Suspense>
  );
}
