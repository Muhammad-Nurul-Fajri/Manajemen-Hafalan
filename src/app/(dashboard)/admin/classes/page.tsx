"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Building2, Home, Plus, Search, Pencil, Trash2, X,
  Users, Loader2, BookOpen, ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { EmptyState } from "@/components/shared/empty-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import toast from "react-hot-toast";
import { debounce } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
interface ClassItem {
  id: number;
  name: string;
  capacity: number;
  room: { id: number; name: string } | null;
  teacher: { id: number; fullName: string } | null;
  _count: { students: number };
}

interface RoomItem {
  id: number;
  name: string;
  description: string | null;
  _count: { classes: number };
}

interface TeacherOption {
  id: number;
  fullName: string;
}

type Tab = "classes" | "rooms";

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminClassesPage() {
  const [activeTab, setActiveTab] = useState<Tab>("classes");

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
          Kelas &amp; Kamar
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Kelola data kelas belajar dan kamar asrama santri.
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800/60 p-1 rounded-xl w-fit">
        {(["classes", "rooms"] as Tab[]).map((tab) => (
          <button
            key={tab}
            id={`tab-${tab}`}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200
              ${activeTab === tab
                ? "bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              }`}
          >
            {tab === "classes" ? <Building2 className="w-4 h-4" /> : <Home className="w-4 h-4" />}
            {tab === "classes" ? "Kelas" : "Kamar"}
          </button>
        ))}
      </div>

      {/* Tab Panel */}
      <AnimatePresence mode="wait">
        {activeTab === "classes" ? (
          <motion.div
            key="classes"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <ClassesTab />
          </motion.div>
        ) : (
          <motion.div
            key="rooms"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <RoomsTab />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Classes Tab
// ─────────────────────────────────────────────────────────────────────────────
function ClassesTab() {
  const [classes, setClasses]           = useState<ClassItem[]>([]);
  const [rooms, setRooms]               = useState<RoomItem[]>([]);
  const [teachers, setTeachers]         = useState<TeacherOption[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [search, setSearch]             = useState("");
  const [showModal, setShowModal]       = useState(false);
  const [editItem, setEditItem]         = useState<ClassItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", roomId: "", teacherId: "", capacity: "30",
  });

  const fetchClasses = useCallback(async (q = "") => {
    setIsLoading(true);
    try {
      const res  = await fetch(`/api/admin/classes?limit=50&search=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (data.success) setClasses(data.data);
    } catch {
      toast.error("Gagal memuat data kelas.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchDeps = useCallback(async () => {
    try {
      const [rRes, tRes] = await Promise.all([
        fetch("/api/admin/rooms?limit=100"),
        fetch("/api/admin/teachers?limit=100"),
      ]);
      const [rData, tData] = await Promise.all([rRes.json(), tRes.json()]);
      if (rData.success) setRooms(rData.data);
      if (tData.success) setTeachers(tData.data);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchClasses();
    fetchDeps();
  }, [fetchClasses, fetchDeps]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((v: string) => fetchClasses(v), 400),
    [fetchClasses]
  );

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: "", roomId: "", teacherId: "", capacity: "30" });
    setShowModal(true);
  };

  const openEdit = (c: ClassItem) => {
    setEditItem(c);
    setForm({
      name:      c.name,
      roomId:    c.room?.id.toString()    ?? "",
      teacherId: c.teacher?.id.toString() ?? "",
      capacity:  c.capacity.toString(),
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const method  = editItem ? "PUT" : "POST";
      const payload = editItem ? { ...form, id: editItem.id } : form;
      const res  = await fetch("/api/admin/classes", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editItem ? "Kelas berhasil diperbarui!" : "Kelas berhasil ditambahkan!");
        setShowModal(false);
        fetchClasses(search);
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
    if (!confirm(`Hapus kelas "${name}"?\nSemua santri di kelas ini akan dilepas dari kelas.`)) return;
    try {
      const res  = await fetch(`/api/admin/classes?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Kelas berhasil dihapus!");
        fetchClasses(search);
      } else {
        toast.error(data.message || "Gagal menghapus kelas.");
      }
    } catch {
      toast.error("Terjadi kesalahan server.");
    }
  };

  return (
    <>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            id="search-classes"
            type="text"
            placeholder="Cari nama kelas..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              debouncedSearch(e.target.value);
            }}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm"
          />
        </div>
        <button
          id="btn-add-class"
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-sm shadow-emerald-500/20 transition-all"
        >
          <Plus className="w-4 h-4" /> Tambah Kelas
        </button>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
      ) : classes.length === 0 ? (
        <EmptyState
          title="Belum ada Kelas"
          description="Tambahkan kelas baru untuk mengorganisir santri dan ustadz."
          icon={<Building2 className="w-10 h-10 text-zinc-400" />}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls, i) => {
            const fillPct = Math.min(100, Math.round((cls._count.students / cls.capacity) * 100));
            return (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-zinc-100 leading-tight">{cls.name}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">Kapasitas {cls.capacity} santri</p>
                    </div>
                  </div>
                  {/* Actions – appear on hover */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      id={`btn-edit-class-${cls.id}`}
                      onClick={() => openEdit(cls)}
                      className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-zinc-400 hover:text-blue-600 transition-colors"
                      title="Edit kelas"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      id={`btn-delete-class-${cls.id}`}
                      onClick={() => handleDelete(cls.id, cls.name)}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-zinc-400 hover:text-red-500 transition-colors"
                      title="Hapus kelas"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Meta */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                    <span className="flex items-center gap-1.5 text-xs">
                      <Users className="w-3.5 h-3.5" /> Santri
                    </span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{cls._count.students}</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                    <span className="flex items-center gap-1.5 text-xs">
                      <Home className="w-3.5 h-3.5" /> Kamar
                    </span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200 text-xs">
                      {cls.room?.name ?? <em className="text-zinc-400">Belum diset</em>}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                    <span className="flex items-center gap-1.5 text-xs">
                      <BookOpen className="w-3.5 h-3.5" /> Ustadz
                    </span>
                    <span className="font-medium text-zinc-800 dark:text-zinc-200 text-xs truncate max-w-[140px] text-right">
                      {cls.teacher?.fullName ?? <em className="text-zinc-400">Belum diset</em>}
                    </span>
                  </div>
                </div>

                {/* Fill bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-zinc-400 mb-1">
                    <span>Kapasitas terisi</span>
                    <span className={fillPct >= 90 ? "text-red-500 font-semibold" : fillPct >= 70 ? "text-amber-500 font-semibold" : ""}>{fillPct}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${fillPct >= 90 ? "bg-red-400" : fillPct >= 70 ? "bg-amber-400" : "bg-emerald-500"}`}
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <ClassModal
            form={form}
            setForm={setForm}
            editItem={editItem}
            rooms={rooms}
            teachers={teachers}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            onClose={() => setShowModal(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Rooms Tab
// ─────────────────────────────────────────────────────────────────────────────
function RoomsTab() {
  const [rooms, setRooms]               = useState<RoomItem[]>([]);
  const [isLoading, setIsLoading]       = useState(true);
  const [search, setSearch]             = useState("");
  const [showModal, setShowModal]       = useState(false);
  const [editItem, setEditItem]         = useState<RoomItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm]                 = useState({ name: "", description: "" });

  const fetchRooms = useCallback(async (q = "") => {
    setIsLoading(true);
    try {
      const res  = await fetch(`/api/admin/rooms?limit=50&search=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (data.success) setRooms(data.data);
    } catch {
      toast.error("Gagal memuat data kamar.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((v: string) => fetchRooms(v), 400),
    [fetchRooms]
  );

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: "", description: "" });
    setShowModal(true);
  };

  const openEdit = (r: RoomItem) => {
    setEditItem(r);
    setForm({ name: r.name, description: r.description ?? "" });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const method  = editItem ? "PUT" : "POST";
      const payload = editItem ? { ...form, id: editItem.id } : form;
      const res  = await fetch("/api/admin/rooms", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editItem ? "Kamar berhasil diperbarui!" : "Kamar berhasil ditambahkan!");
        setShowModal(false);
        fetchRooms(search);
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
    if (!confirm(`Hapus kamar "${name}"?\nSemua kelas yang terhubung akan dilepas dari kamar ini.`)) return;
    try {
      const res  = await fetch(`/api/admin/rooms?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Kamar berhasil dihapus!");
        fetchRooms(search);
      } else {
        toast.error(data.message || "Gagal menghapus kamar.");
      }
    } catch {
      toast.error("Terjadi kesalahan server.");
    }
  };

  return (
    <>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            id="search-rooms"
            type="text"
            placeholder="Cari nama kamar..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              debouncedSearch(e.target.value);
            }}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm"
          />
        </div>
        <button
          id="btn-add-room"
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-sm shadow-teal-500/20 transition-all"
        >
          <Plus className="w-4 h-4" /> Tambah Kamar
        </button>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <CardSkeleton /><CardSkeleton />
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState
          title="Belum ada Kamar"
          description="Tambahkan kamar asrama untuk dihubungkan dengan kelas belajar."
          icon={<Home className="w-10 h-10 text-zinc-400" />}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room, i) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center shrink-0">
                    <Home className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-zinc-100 leading-tight">{room.name}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{room._count.classes} kelas terhubung</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    id={`btn-edit-room-${room.id}`}
                    onClick={() => openEdit(room)}
                    className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-zinc-400 hover:text-blue-600 transition-colors"
                    title="Edit kamar"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    id={`btn-delete-room-${room.id}`}
                    onClick={() => handleDelete(room.id, room.name)}
                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-zinc-400 hover:text-red-500 transition-colors"
                    title="Hapus kamar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {room.description && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-start gap-1.5 mb-3">
                  <ChevronRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-teal-400" />
                  {room.description}
                </p>
              )}

              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full
                  ${room._count.classes > 0
                    ? "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400"
                    : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  <Building2 className="w-3 h-3" />
                  {room._count.classes > 0 ? `${room._count.classes} Kelas` : "Belum ada kelas"}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <RoomModal
            form={form}
            setForm={setForm}
            editItem={editItem}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            onClose={() => setShowModal(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Class Modal
// ─────────────────────────────────────────────────────────────────────────────
interface ClassModalProps {
  form: { name: string; roomId: string; teacherId: string; capacity: string };
  setForm: React.Dispatch<React.SetStateAction<{ name: string; roomId: string; teacherId: string; capacity: string }>>;
  editItem: ClassItem | null;
  rooms: RoomItem[];
  teachers: TeacherOption[];
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

function ClassModal({ form, setForm, editItem, rooms, teachers, isSubmitting, onSubmit, onClose }: ClassModalProps) {
  const f = (k: keyof typeof form, v: string) => setForm(prev => ({ ...prev, [k]: v }));
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md border border-zinc-200 dark:border-zinc-800"
        initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100">{editItem ? "Edit Kelas" : "Tambah Kelas"}</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Nama Kelas <span className="text-red-500">*</span>
            </label>
            <input
              id="class-name"
              required
              value={form.name}
              onChange={(e) => f("name", e.target.value)}
              placeholder="Contoh: Kelas 1A, Tahfidz Juz 30..."
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
          </div>

          {/* Capacity */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Kapasitas Santri</label>
            <input
              id="class-capacity"
              type="number" min="1" max="200"
              value={form.capacity}
              onChange={(e) => f("capacity", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
          </div>

          {/* Room */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Kamar</label>
            <select
              id="class-room"
              value={form.roomId}
              onChange={(e) => f("roomId", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            >
              <option value="">— Pilih Kamar (opsional) —</option>
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>

          {/* Teacher */}
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Ustadz Pembimbing</label>
            <select
              id="class-teacher"
              value={form.teacherId}
              onChange={(e) => f("teacherId", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            >
              <option value="">— Pilih Ustadz (opsional) —</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.fullName}</option>)}
            </select>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
            >
              Batal
            </button>
            <button
              type="submit" disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white text-sm font-semibold shadow-sm shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {editItem ? "Simpan Perubahan" : "Tambah Kelas"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Room Modal
// ─────────────────────────────────────────────────────────────────────────────
interface RoomModalProps {
  form: { name: string; description: string };
  setForm: React.Dispatch<React.SetStateAction<{ name: string; description: string }>>;
  editItem: RoomItem | null;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

function RoomModal({ form, setForm, editItem, isSubmitting, onSubmit, onClose }: RoomModalProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md border border-zinc-200 dark:border-zinc-800"
        initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
              <Home className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            </div>
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100">{editItem ? "Edit Kamar" : "Tambah Kamar"}</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Nama Kamar <span className="text-red-500">*</span>
            </label>
            <input
              id="room-name"
              required
              value={form.name}
              onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Contoh: Kamar Al-Fatihah, Asrama Barat..."
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Keterangan</label>
            <textarea
              id="room-description"
              value={form.description}
              onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              placeholder="Deskripsi kamar (opsional)..."
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all resize-none"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
            >
              Batal
            </button>
            <button
              type="submit" disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:opacity-60 text-white text-sm font-semibold shadow-sm shadow-teal-500/20 transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {editItem ? "Simpan Perubahan" : "Tambah Kamar"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
