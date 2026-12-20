"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpDown,
  BookMarked,
  Filter,
  RotateCcw,
  Search,
  Users,
  X,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export interface UstadzStudentItem {
  id: number;
  nis: string;
  fullName: string;
  gender: string;
  status: string;
  class: { id: number; name: string } | null;
  _count: { memorizations: number };
}

type SortOption =
  | "name_asc"
  | "name_desc"
  | "memorizations_desc"
  | "memorizations_asc";

const STATUS_BADGE_MAP: Record<string, { label: string; className: string }> = {
  active: {
    label: "Aktif",
    className:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400",
  },
  inactive: {
    label: "Nonaktif",
    className: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400",
  },
  graduated: {
    label: "Lulus",
    className:
      "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400",
  },
};

const SELECT_CLASS =
  "w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-sm text-zinc-900 dark:text-zinc-100";

function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function UstadzMyStudentsClient({
  students,
}: {
  students: UstadzStudentItem[];
}) {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [memorizationFilter, setMemorizationFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("name_asc");

  const { classOptions, hasUnassignedClass } = useMemo(() => {
    const classMap = new Map<number, string>();
    let unassigned = false;

    for (const student of students) {
      if (student.class) {
        classMap.set(student.class.id, student.class.name);
      } else {
        unassigned = true;
      }
    }

    const options = Array.from(classMap.entries())
      .map(([id, name]) => ({ id: String(id), name }))
      .sort((a, b) => a.name.localeCompare(b.name, "id"));

    return { classOptions: options, hasUnassignedClass: unassigned };
  }, [students]);

  const hasActiveFilters =
    search.trim() !== "" ||
    classFilter !== "all" ||
    genderFilter !== "all" ||
    statusFilter !== "all" ||
    memorizationFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setClassFilter("all");
    setGenderFilter("all");
    setStatusFilter("all");
    setMemorizationFilter("all");
    setSortBy("name_asc");
  };

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = students.filter((student) => {
      if (query) {
        const matchesName = student.fullName.toLowerCase().includes(query);
        const matchesNis = student.nis.toLowerCase().includes(query);
        const matchesClass = (student.class?.name ?? "")
          .toLowerCase()
          .includes(query);
        if (!matchesName && !matchesNis && !matchesClass) return false;
      }

      if (classFilter === "none" && student.class !== null) return false;
      if (
        classFilter !== "all" &&
        classFilter !== "none" &&
        String(student.class?.id ?? "") !== classFilter
      ) {
        return false;
      }

      if (genderFilter !== "all" && student.gender !== genderFilter) {
        return false;
      }

      if (statusFilter !== "all" && student.status !== statusFilter) {
        return false;
      }

      if (
        memorizationFilter === "has_memorizations" &&
        student._count.memorizations === 0
      ) {
        return false;
      }
      if (
        memorizationFilter === "no_memorizations" &&
        student._count.memorizations > 0
      ) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "name_desc":
          return b.fullName.localeCompare(a.fullName, "id");
        case "memorizations_desc":
          return (
            b._count.memorizations - a._count.memorizations ||
            a.fullName.localeCompare(b.fullName, "id")
          );
        case "memorizations_asc":
          return (
            a._count.memorizations - b._count.memorizations ||
            a.fullName.localeCompare(b.fullName, "id")
          );
        case "name_asc":
        default:
          return a.fullName.localeCompare(b.fullName, "id");
      }
    });
  }, [
    students,
    search,
    classFilter,
    genderFilter,
    statusFilter,
    memorizationFilter,
    sortBy,
  ]);

  if (students.length === 0) {
    return (
      <EmptyState
        title="Belum ada santri binaan"
        description="Anda belum ditugaskan untuk membimbing santri manapun. Silakan hubungi admin."
        icon={<Users className="w-10 h-10 text-zinc-400" />}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400 pointer-events-none" />
          <input
            id="search-my-students"
            type="text"
            aria-label="Cari santri binaan"
            placeholder="Cari santri berdasarkan nama, NIS, atau kelas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-10 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-sm text-zinc-900 dark:text-zinc-100"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Class Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <select
              id="filter-class"
              aria-label="Filter berdasarkan kelas"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="all">Semua Kelas</option>
              {classOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
              {hasUnassignedClass && (
                <option value="none">Belum ada kelas</option>
              )}
            </select>
          </div>

          {/* Gender Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <select
              id="filter-gender"
              aria-label="Filter berdasarkan jenis kelamin"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="all">Semua Jenis Kelamin</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <select
              id="filter-status"
              aria-label="Filter berdasarkan status santri"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
              <option value="graduated">Lulus</option>
            </select>
          </div>

          {/* Memorization Filter */}
          <div className="relative">
            <BookMarked className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <select
              id="filter-memorizations"
              aria-label="Filter berdasarkan status setoran"
              value={memorizationFilter}
              onChange={(e) => setMemorizationFilter(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="all">Semua Setoran</option>
              <option value="has_memorizations">Sudah Ada Setoran</option>
              <option value="no_memorizations">Belum Ada Setoran</option>
            </select>
          </div>

          {/* Sort */}
          <div className="relative">
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <select
              id="sort-my-students"
              aria-label="Urutkan santri"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className={SELECT_CLASS}
            >
              <option value="name_asc">Nama (A–Z)</option>
              <option value="name_desc">Nama (Z–A)</option>
              <option value="memorizations_desc">Setoran Terbanyak</option>
              <option value="memorizations_asc">Setoran Tersedikit</option>
            </select>
          </div>
        </div>

        {/* Summary & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
          <span>
            Menampilkan{" "}
            <strong className="text-zinc-800 dark:text-zinc-200">
              {filteredStudents.length}
            </strong>{" "}
            dari{" "}
            <strong className="text-zinc-800 dark:text-zinc-200">
              {students.length}
            </strong>{" "}
            santri
          </span>
          {(hasActiveFilters || sortBy !== "name_asc") && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {filteredStudents.length === 0 ? (
        <EmptyState
          title="Santri tidak ditemukan"
          description="Tidak ada santri yang sesuai dengan pencarian atau filter yang dipilih."
          icon={<Users className="w-10 h-10 text-zinc-400" />}
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Filter
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student) => {
            const statusBadge = STATUS_BADGE_MAP[student.status] ?? {
              label: student.status,
              className:
                "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
            };

            return (
              <div
                key={student.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-lg shrink-0">
                      {getInitials(student.fullName)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-zinc-900 dark:text-zinc-100 truncate">
                        {student.fullName}
                      </h3>
                      <p className="text-xs text-zinc-500 truncate">
                        {student.nis} • {student.gender}
                      </p>
                      <p className="text-xs text-zinc-500 truncate">
                        {student.class?.name || "Belum ada kelas"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusBadge.className}`}
                  >
                    {statusBadge.label}
                  </span>
                </div>

                <div className="mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                    <BookMarked className="w-4 h-4 text-blue-500 shrink-0" />
                    <span>{student._count.memorizations} Setoran</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/ustadz/students/${student.id}`}
                      className="text-xs font-medium bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Detail
                    </Link>
                    <Link
                      href={`/ustadz/add-memorization?studentId=${student.id}`}
                      className="text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:hover:bg-emerald-900/50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Activity className="w-3 h-3" /> Input Setoran
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
