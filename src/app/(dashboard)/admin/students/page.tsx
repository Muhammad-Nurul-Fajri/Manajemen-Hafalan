"use client";

import { useState, useEffect, useCallback } from "react";
import { GraduationCap, Plus, Search, Loader2, X, Edit, Trash } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { EmptyState } from "@/components/shared/empty-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import toast from "react-hot-toast";
import { debounce } from "@/lib/utils";

interface Student {
  id: number;
  nis: string;
  fullName: string;
  gender: string;
  status: string;
  class: { id: number; name: string } | null;
  teacher: { id: number; fullName: string } | null;
  parent: { id: number; fatherName: string } | null;
  _count: { memorizations: number };
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface TeacherItem {
  id: number;
  fullName: string;
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);

  const fetchStudents = useCallback(async (searchQuery = "", pageNum = 1) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/students?page=${pageNum}&limit=10&search=${searchQuery}`);
      const data = await res.json();
      if (data.success) {
        setStudents(data.data);
        setMeta(data.meta);
      }
    } catch {
      toast.error("Gagal mengambil data santri.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTeachers = async () => {
    try {
      const res = await fetch("/api/admin/teachers?limit=100");
      const data = await res.json();
      if (data.success) setTeachers(data.data);
    } catch { /* silent */ }
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchStudents();
      fetchTeachers();
    });
  }, [fetchStudents]);

  const handleSearch = debounce((value: string) => {
    setPage(1);
    fetchStudents(value, 1);
  }, 400);

  const handleAddStudent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Santri berhasil ditambahkan!");
        setShowAddForm(false);
        fetchStudents(search, page);
      } else {
        toast.error(data.message || "Gagal menambahkan santri.");
      }
    } catch {
      toast.error("Terjadi kesalahan server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
            Manajemen Santri
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Kelola data santri dan pantau perkembangan hafalan mereka.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm shadow-emerald-500/20 transition-all"
        >
          <Plus className="w-5 h-5" /> Tambah Santri
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
        <input
          type="text"
          placeholder="Cari berdasarkan nama atau NIS..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            handleSearch(e.target.value);
          }}
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">
          <CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
      ) : students.length === 0 ? (
        <EmptyState
          title="Belum ada data Santri"
          description="Tambahkan data santri untuk mulai memantau perkembangan hafalan."
          icon={<GraduationCap className="w-10 h-10 text-zinc-400" />}
        />
      ) : (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-950/50 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Santri</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4 hidden md:table-cell">Kelas</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4 hidden lg:table-cell">Ustadz Pembimbing</th>
                  <th className="text-center font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Setoran</th>
                  <th className="text-center font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <motion.tr
                    key={s.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-700 dark:text-teal-400 font-bold text-sm">
                          {s.fullName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100">{s.fullName}</p>
                          <p className="text-xs text-zinc-500">NIS: {s.nis}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                      {s.class?.name || <span className="text-zinc-400 italic">Belum ada</span>}
                    </td>
                    <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400 hidden lg:table-cell">
                      {s.teacher?.fullName || <span className="text-zinc-400 italic">Belum ada</span>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-xs font-bold px-2.5 py-1 rounded-full">
                        {s._count.memorizations}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${s.status === "active" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400" : "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400"}`}>
                        {s.status === "active" ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-200 dark:border-zinc-800">
              <p className="text-sm text-zinc-500">
                Menampilkan {((page - 1) * 10) + 1}–{Math.min(page * 10, meta.total)} dari {meta.total}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => { setPage(p => p - 1); fetchStudents(search, page - 1); }}
                  disabled={page <= 1}
                  className="px-4 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-50 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={() => { setPage(p => p + 1); fetchStudents(search, page + 1); }}
                  disabled={page >= meta.totalPages}
                  className="px-4 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-50 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Student Modal */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAddForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl p-8 w-full max-w-lg border border-zinc-200 dark:border-zinc-800 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">Tambah Santri Baru</h3>
                <button onClick={() => setShowAddForm(false)} className="text-zinc-400 hover:text-zinc-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddStudent} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">NIS *</label>
                    <input name="nis" required className="mt-1 w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Jenis Kelamin *</label>
                    <select name="gender" required className="mt-1 w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100">
                      <option value="">Pilih</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Nama Lengkap *</label>
                  <input name="fullName" required className="mt-1 w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Tempat Lahir</label>
                    <input name="birthPlace" className="mt-1 w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Tanggal Lahir</label>
                    <input name="birthDate" type="date" className="mt-1 w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Ustadz Pembimbing</label>
                  <select name="teacherId" className="mt-1 w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100">
                    <option value="">-- Pilih Ustadz --</option>
                    {teachers.map(t => (
                      <option key={t.id} value={t.id}>{t.fullName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Alamat</label>
                  <textarea name="address" rows={2} className="mt-1 w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 resize-none" />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <button type="button" onClick={() => setShowAddForm(false)} className="px-5 py-2.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 font-medium transition-colors">
                    Batal
                  </button>
                  <button type="submit" disabled={isSubmitting} className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-sm flex items-center gap-2 disabled:opacity-70 transition-all">
                    {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</> : "Simpan"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
