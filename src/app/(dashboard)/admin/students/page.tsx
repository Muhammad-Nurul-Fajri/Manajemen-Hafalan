"use client";

import { useState, useEffect, useCallback } from "react";
import { GraduationCap, Plus, Search, Loader2, X, Pencil, Trash2 } from "lucide-react";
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
  birthPlace: string | null;
  birthDate: string | null;
  address: string | null;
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

interface SelectOption {
  id: number;
  name: string;
}

interface StudentForm {
  nis: string;
  fullName: string;
  gender: string;
  birthPlace: string;
  birthDate: string;
  address: string;
  classId: string;
  teacherId: string;
  parentId: string;
  status: string;
}

const EMPTY_FORM: StudentForm = {
  nis: "", fullName: "", gender: "", birthPlace: "", birthDate: "",
  address: "", classId: "", teacherId: "", parentId: "", status: "active",
};

export default function AdminStudentsPage() {
  const [students, setStudents]         = useState<Student[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [search, setSearch]             = useState("");
  const [page, setPage]                 = useState(1);
  const [meta, setMeta]                 = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [showModal, setShowModal]       = useState(false);
  const [editStudent, setEditStudent]   = useState<Student | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [teachers, setTeachers] = useState<SelectOption[]>([]);
  const [classes, setClasses]   = useState<SelectOption[]>([]);
  const [parents, setParents]   = useState<SelectOption[]>([]);

  const [form, setForm] = useState<StudentForm>(EMPTY_FORM);

  const fetchStudents = useCallback(async (searchQuery = "", pageNum = 1) => {
    setIsLoading(true);
    try {
      const res  = await fetch(`/api/admin/students?page=${pageNum}&limit=10&search=${encodeURIComponent(searchQuery)}`);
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

  const fetchDropdowns = useCallback(async () => {
    try {
      const [tRes, cRes, pRes] = await Promise.all([
        fetch("/api/admin/teachers?limit=100"),
        fetch("/api/admin/classes?limit=100"),
        fetch("/api/admin/parents?limit=100"),
      ]);
      const [tData, cData, pData] = await Promise.all([tRes.json(), cRes.json(), pRes.json()]);

      if (tData.success) {
        setTeachers(tData.data.map((t: { id: number; fullName: string }) => ({ id: t.id, name: t.fullName })));
      }
      if (cData.success) {
        setClasses(cData.data.map((c: { id: number; name: string }) => ({ id: c.id, name: c.name })));
      }
      if (pData.success) {
        setParents(pData.data.map((p: { id: number; fatherName: string }) => ({ id: p.id, name: p.fatherName })));
      }
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchStudents();
    fetchDropdowns();
  }, [fetchStudents, fetchDropdowns]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleSearch = useCallback(
    debounce((value: string) => { setPage(1); fetchStudents(value, 1); }, 400),
    [fetchStudents]
  );

  const openAdd = () => {
    setEditStudent(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (s: Student) => {
    setEditStudent(s);
    setForm({
      nis:        s.nis,
      fullName:   s.fullName,
      gender:     s.gender,
      birthPlace: s.birthPlace ?? "",
      birthDate:  s.birthDate ? new Date(s.birthDate).toISOString().split("T")[0] : "",
      address:    s.address   ?? "",
      classId:    s.class?.id.toString()   ?? "",
      teacherId:  s.teacher?.id.toString() ?? "",
      parentId:   s.parent?.id.toString()  ?? "",
      status:     s.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = editStudent ? { ...form, id: editStudent.id } : form;
      const res  = await fetch("/api/admin/students", {
        method:  editStudent ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editStudent ? "Data santri berhasil diperbarui!" : "Santri berhasil ditambahkan!");
        setShowModal(false);
        fetchStudents(search, page);
      } else {
        toast.error(data.message || "Gagal menyimpan data.");
      }
    } catch {
      toast.error("Terjadi kesalahan server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Hapus santri "${name}"?\nSemua data hafalan dan riwayat terkait akan dihapus permanen.`)) return;
    try {
      const res  = await fetch(`/api/admin/students?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Santri berhasil dihapus!");
        fetchStudents(search, page);
      } else {
        toast.error(data.message || "Gagal menghapus santri.");
      }
    } catch {
      toast.error("Terjadi kesalahan server.");
    }
  };

  const f = (k: keyof StudentForm, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">Manajemen Santri</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Kelola data santri dan alokasi pembimbing.</p>
        </div>
        <button id="btn-add-student" onClick={openAdd}
          className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm shadow-emerald-500/20 transition-all">
          <Plus className="w-5 h-5" /> Tambah Santri
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
        <input id="search-students" type="text"
          placeholder="Cari berdasarkan nama atau NIS..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); handleSearch(e.target.value); }}
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100" />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3"><CardSkeleton /><CardSkeleton /><CardSkeleton /></div>
      ) : students.length === 0 ? (
        <EmptyState title="Belum ada data Santri"
          description="Tambahkan data santri untuk mulai memantau perkembangan hafalan."
          icon={<GraduationCap className="w-10 h-10 text-zinc-400" />} />
      ) : (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-950/50 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Santri</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4 hidden md:table-cell">Kelas</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4 hidden lg:table-cell">Pembimbing</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4 hidden xl:table-cell">Wali Santri</th>
                  <th className="text-center font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Setoran</th>
                  <th className="text-center font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Status</th>
                  <th className="text-center font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <motion.tr key={s.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-700 dark:text-teal-400 font-bold text-sm shrink-0">
                          {s.fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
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
                    <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400 hidden xl:table-cell">
                      {s.parent?.fatherName || <span className="text-zinc-400 italic">Belum ada</span>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-xs font-bold px-2.5 py-1 rounded-full">
                        {s._count.memorizations}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${s.status === "active"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400"
                        : "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400"}`}>
                        {s.status === "active" ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-1">
                        <button id={`btn-edit-student-${s.id}`} onClick={() => openEdit(s)}
                          className="p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-zinc-400 hover:text-blue-600 transition-colors" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button id={`btn-delete-student-${s.id}`} onClick={() => handleDelete(s.id, s.fullName)}
                          className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-zinc-400 hover:text-red-500 transition-colors" title="Hapus">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
                <button onClick={() => { const pr = page - 1; setPage(pr); fetchStudents(search, pr); }}
                  disabled={page <= 1}
                  className="px-4 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-50 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                  Sebelumnya
                </button>
                <button onClick={() => { const pr = page + 1; setPage(pr); fetchStudents(search, pr); }}
                  disabled={page >= meta.totalPages}
                  className="px-4 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-50 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                  Selanjutnya
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl w-full max-w-lg border border-zinc-200 dark:border-zinc-800 max-h-[90vh] overflow-y-auto">

              {/* Modal Header */}
              <div className="flex items-center justify-between px-8 py-6 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                    <GraduationCap className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  </div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
                    {editStudent ? "Edit Data Santri" : "Tambah Santri Baru"}
                  </h3>
                </div>
                <button onClick={() => setShowModal(false)}
                  className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-8 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      NIS <span className="text-red-500">*</span>
                    </label>
                    <input id="student-nis" required value={form.nis} onChange={(e) => f("nis", e.target.value)}
                      placeholder="Nomor Induk Santri"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Jenis Kelamin <span className="text-red-500">*</span>
                    </label>
                    <select id="student-gender" required value={form.gender} onChange={(e) => f("gender", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm">
                      <option value="">Pilih</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input id="student-fullName" required value={form.fullName} onChange={(e) => f("fullName", e.target.value)}
                    placeholder="Nama lengkap santri"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Tempat Lahir</label>
                    <input id="student-birthPlace" value={form.birthPlace} onChange={(e) => f("birthPlace", e.target.value)}
                      placeholder="Kota lahir"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Tanggal Lahir</label>
                    <input id="student-birthDate" type="date" value={form.birthDate} onChange={(e) => f("birthDate", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Kelas</label>
                    <select id="student-classId" value={form.classId} onChange={(e) => f("classId", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm">
                      <option value="">-- Pilih Kelas --</option>
                      {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Ustadz Pembimbing</label>
                    <select id="student-teacherId" value={form.teacherId} onChange={(e) => f("teacherId", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm">
                      <option value="">-- Pilih Ustadz --</option>
                      {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Wali Santri</label>
                  <select id="student-parentId" value={form.parentId} onChange={(e) => f("parentId", e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm">
                    <option value="">-- Pilih Wali Santri --</option>
                    {parents.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>

                {editStudent && (
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Status Santri</label>
                    <select id="student-status" value={form.status} onChange={(e) => f("status", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm">
                      <option value="active">Aktif</option>
                      <option value="inactive">Nonaktif</option>
                      <option value="graduated">Lulus</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Alamat</label>
                  <textarea id="student-address" rows={2} value={form.address} onChange={(e) => f("address", e.target.value)}
                    placeholder="Alamat lengkap santri"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm resize-none" />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <button type="button" onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 font-medium transition-colors text-sm">
                    Batal
                  </button>
                  <button type="submit" disabled={isSubmitting}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-sm flex items-center gap-2 disabled:opacity-70 transition-all text-sm">
                    {isSubmitting
                      ? <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</>
                      : editStudent ? "Simpan Perubahan" : "Tambah Santri"}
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
