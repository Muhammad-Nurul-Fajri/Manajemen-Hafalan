"use client";

import { useState, useEffect, useCallback } from "react";
import { UserCheck, Plus, Search, Loader2, X, Pencil, Trash2, GraduationCap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { EmptyState } from "@/components/shared/empty-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import toast from "react-hot-toast";
import { debounce } from "@/lib/utils";

interface ParentItem {
  id: number;
  fatherName: string;
  motherName: string | null;
  phone: string | null;
  address: string | null;
  user: { id: number; email: string; isActive: boolean };
  students: { id: number; fullName: string }[];
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ParentForm {
  fatherName: string;
  motherName: string;
  email: string;
  password: string;
  phone: string;
  address: string;
}

const EMPTY_FORM: ParentForm = {
  fatherName: "", motherName: "", email: "", password: "", phone: "", address: "",
};

export default function AdminParentsPage() {
  const [parents, setParents]           = useState<ParentItem[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [search, setSearch]             = useState("");
  const [page, setPage]                 = useState(1);
  const [meta, setMeta]                 = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [showModal, setShowModal]       = useState(false);
  const [editParent, setEditParent]     = useState<ParentItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm]                 = useState<ParentForm>(EMPTY_FORM);

  const fetchParents = useCallback(async (searchQuery = "", pageNum = 1) => {
    setIsLoading(true);
    try {
      const res  = await fetch(`/api/admin/parents?page=${pageNum}&limit=10&search=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data.success) {
        setParents(data.data);
        setMeta(data.meta);
      }
    } catch {
      toast.error("Gagal mengambil data wali santri.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchParents(); }, [fetchParents]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleSearch = useCallback(
    debounce((value: string) => { setPage(1); fetchParents(value, 1); }, 400),
    [fetchParents]
  );

  const openAdd = () => {
    setEditParent(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (p: ParentItem) => {
    setEditParent(p);
    setForm({
      fatherName: p.fatherName,
      motherName: p.motherName ?? "",
      email:      p.user.email,
      password:   "",
      phone:      p.phone   ?? "",
      address:    p.address ?? "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = editParent ? { ...form, id: editParent.id } : form;
      const res  = await fetch("/api/admin/parents", {
        method:  editParent ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editParent ? "Data wali berhasil diperbarui!" : "Wali santri berhasil ditambahkan!");
        setShowModal(false);
        fetchParents(search, page);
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
    if (!confirm(`Hapus wali santri "${name}"?\nAkun login akan dihapus dan tautan ke santri akan dilepas.`)) return;
    try {
      const res  = await fetch(`/api/admin/parents?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Wali santri berhasil dihapus!");
        fetchParents(search, page);
      } else {
        toast.error(data.message || "Gagal menghapus data.");
      }
    } catch {
      toast.error("Terjadi kesalahan server.");
    }
  };

  const f = (k: keyof ParentForm, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">Manajemen Wali Santri</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Kelola data dan akun orang tua/wali santri.</p>
        </div>
        <button id="btn-add-parent" onClick={openAdd}
          className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm shadow-emerald-500/20 transition-all">
          <Plus className="w-5 h-5" /> Tambah Wali Santri
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
        <input id="search-parents" type="text"
          placeholder="Cari berdasarkan nama ayah/ibu atau email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); handleSearch(e.target.value); }}
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100" />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3"><CardSkeleton /><CardSkeleton /><CardSkeleton /></div>
      ) : parents.length === 0 ? (
        <EmptyState title="Belum ada data Wali Santri"
          description="Tambahkan orang tua/wali santri untuk menghubungkan mereka dengan data hafalan anak."
          icon={<UserCheck className="w-10 h-10 text-zinc-400" />} />
      ) : (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-950/50 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Wali Santri</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4 hidden md:table-cell">Nama Ibu</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4 hidden lg:table-cell">Kontak</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Santri (Anak)</th>
                  <th className="text-center font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Status</th>
                  <th className="text-center font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {parents.map((p, i) => (
                  <motion.tr key={p.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-700 dark:text-teal-400 font-bold text-sm shrink-0">
                          {p.fatherName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100">{p.fatherName}</p>
                          <p className="text-xs text-zinc-500">{p.user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400 hidden md:table-cell">{p.motherName || "—"}</td>
                    <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400 hidden lg:table-cell">{p.phone || "—"}</td>
                    <td className="px-6 py-4">
                      {p.students.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {p.students.map(s => (
                            <span key={s.id} className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 text-xs px-2.5 py-0.5 rounded-full font-medium">
                              <GraduationCap className="w-3 h-3" /> {s.fullName}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-400 italic">Belum terhubung</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${p.user.isActive
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400"
                        : "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400"}`}>
                        {p.user.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-1">
                        <button id={`btn-edit-parent-${p.id}`} onClick={() => openEdit(p)}
                          className="p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-zinc-400 hover:text-blue-600 transition-colors" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button id={`btn-delete-parent-${p.id}`} onClick={() => handleDelete(p.id, p.fatherName)}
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
                <button onClick={() => { const pr = page - 1; setPage(pr); fetchParents(search, pr); }}
                  disabled={page <= 1}
                  className="px-4 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-50 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                  Sebelumnya
                </button>
                <button onClick={() => { const pr = page + 1; setPage(pr); fetchParents(search, pr); }}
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
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
                    {editParent ? "Edit Wali Santri" : "Tambah Wali Santri"}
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
                      Nama Ayah <span className="text-red-500">*</span>
                    </label>
                    <input id="parent-fatherName" required value={form.fatherName} onChange={(e) => f("fatherName", e.target.value)}
                      placeholder="Nama lengkap ayah"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Nama Ibu</label>
                    <input id="parent-motherName" value={form.motherName} onChange={(e) => f("motherName", e.target.value)}
                      placeholder="Nama lengkap ibu"
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Email Login <span className="text-red-500">*</span>
                  </label>
                  <input id="parent-email" type="email" required value={form.email} onChange={(e) => f("email", e.target.value)}
                    placeholder="email@contoh.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Password{" "}
                    {editParent
                      ? <span className="text-zinc-400 font-normal text-xs">(kosongkan jika tidak diubah)</span>
                      : <span className="text-red-500">*</span>}
                  </label>
                  <input id="parent-password" type="password" required={!editParent} minLength={6}
                    value={form.password} onChange={(e) => f("password", e.target.value)}
                    placeholder={editParent ? "••••••••" : "Min. 6 karakter"}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">No. HP / WhatsApp</label>
                  <input id="parent-phone" value={form.phone} onChange={(e) => f("phone", e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100 text-sm" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Alamat</label>
                  <textarea id="parent-address" rows={2} value={form.address} onChange={(e) => f("address", e.target.value)}
                    placeholder="Alamat tempat tinggal"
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
                      : editParent ? "Simpan Perubahan" : "Tambah Wali"}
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
