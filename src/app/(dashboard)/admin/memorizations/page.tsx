"use client";

import { useState, useEffect, useCallback } from "react";
import { BookMarked, Search, Filter, Edit, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { EmptyState } from "@/components/shared/empty-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import toast from "react-hot-toast";
import { debounce, formatDateShort, getMemorizationTypeLabel, getStatusBadge } from "@/lib/utils";
import { determineGrade } from "@/utils/grade";
import GradeBadge from "@/components/GradeBadge";
import AddMemorizationModal from "@/components/AddMemorizationModal";
import EditMemorizationModal from "@/components/EditMemorizationModal";

interface Memorization {
  id: number;
  studentId: number;
  teacherId: number;
  type: string;
  date: string;
  status: string;
  notes?: string;
  student: { fullName: string; nis: string; class: { name: string } | null };
  teacher: { fullName: string };
  details: { id: number; surah: string; surahNumber: number; startVerse: number; endVerse: number; grade: string | null; score: number | null }[];
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function AdminMemorizationsPage() {
  const [memorizations, setMemorizations] = useState<Memorization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedMemorization, setSelectedMemorization] = useState<Memorization | null>(null);

  const fetchMemorizations = useCallback(async (searchQuery = "", typeFilter = "", pageNum = 1) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/memorizations?page=${pageNum}&limit=10&search=${searchQuery}&type=${typeFilter}`);
      const data = await res.json();
      if (data.success) {
        setMemorizations(data.data);
        setMeta(data.meta);
      }
    } catch {
      toast.error("Gagal mengambil data hafalan.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchMemorizations();
    });
  }, [fetchMemorizations]);

  const handleSearch = debounce((value: string) => {
    setPage(1);
    fetchMemorizations(value, filterType, 1);
  }, 400);

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setFilterType(val);
    setPage(1);
    fetchMemorizations(search, val, 1);
  };

  const handleDeleteClick = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus data setoran ini?")) return;
    try {
      const res = await fetch(`/api/admin/memorizations?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Setoran berhasil dihapus");
        fetchMemorizations(search, filterType, page);
      } else {
        toast.error(data.message || "Gagal menghapus setoran");
      }
    } catch {
      toast.error("Terjadi kesalahan");
    }
  };

  const handleEditClick = (m: Memorization) => {
    setSelectedMemorization(m);
    setIsEditOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
            Semua Setoran Hafalan
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Pantau seluruh aktivitas setoran hafalan santri secara real-time.
          </p>
        </div>
        <div>
          <AddMemorizationModal onAdded={() => fetchMemorizations(search, filterType, page)} />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama santri..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              handleSearch(e.target.value);
            }}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div className="relative min-w-[200px]">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400 pointer-events-none" />
          <select
            value={filterType}
            onChange={handleFilterChange}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 appearance-none"
          >
            <option value="">Semua Jenis Setoran</option>
            <option value="ZIYADAH">Ziyadah</option>
            <option value="MURAJAAH">Muraja&apos;ah</option>
            <option value="QIRAAH">Qira&apos;ah</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">
          <CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
      ) : memorizations.length === 0 ? (
        <EmptyState
          title="Tidak ada data hafalan"
          description={search || filterType ? "Tidak ada hafalan yang cocok dengan filter pencarian." : "Belum ada satupun setoran hafalan yang tercatat."}
          icon={<BookMarked className="w-10 h-10 text-zinc-400" />}
        />
      ) : (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-950/50 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Tanggal</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Santri</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Setoran (Surah)</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4 hidden md:table-cell">Jenis</th>
                  <th className="text-left font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4 hidden lg:table-cell">Penguji</th>
                  <th className="text-center font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Nilai & Status</th>
                  <th className="text-center font-semibold text-zinc-600 dark:text-zinc-400 px-6 py-4">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {memorizations.map((m, i) => (
                  <motion.tr
                    key={m.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-950/30 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                      {formatDateShort(m.date)}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">{m.student.fullName}</p>
                      <p className="text-xs text-zinc-500">{m.student.class?.name || "-"}</p>
                    </td>
                    <td className="px-6 py-4">
                      {m.details.map((d, idx) => (
                        <div key={idx}>
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200">{d.surah}</span>
                          <span className="text-zinc-500 text-xs ml-1">(Ayat {d.startVerse}-{d.endVerse})</span>
                        </div>
                      ))}
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                        {getMemorizationTypeLabel(m.type)}
                      </span>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell text-zinc-600 dark:text-zinc-400">
                      {m.teacher.fullName}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-center gap-1.5">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusBadge(m.status).variant === 'success' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400'}`}>
                          {getStatusBadge(m.status).label}
                        </span>
                        {m.details[0]?.grade ? (
                          <GradeBadge grade={m.details[0].grade} />
                        ) : m.details[0]?.score !== null ? (
                          <GradeBadge grade={determineGrade(m.details[0].score)} />
                        ) : null}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex justify-center items-center gap-2">
                        <button
                          onClick={() => handleEditClick(m)}
                          className="p-2 text-zinc-500 hover:text-emerald-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(m.id)}
                          className="p-2 text-zinc-500 hover:text-rose-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        >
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
                <button
                  onClick={() => { setPage(p => p - 1); fetchMemorizations(search, filterType, page - 1); }}
                  disabled={page <= 1}
                  className="px-4 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-50 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={() => { setPage(p => p + 1); fetchMemorizations(search, filterType, page + 1); }}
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

      {selectedMemorization && (
        <EditMemorizationModal
          memorization={selectedMemorization}
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
          onUpdated={() => fetchMemorizations(search, filterType, page)}
        />
      )}
    </div>
  );
}

