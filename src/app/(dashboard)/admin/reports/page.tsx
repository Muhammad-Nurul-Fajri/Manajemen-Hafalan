"use client";

import { useState, useEffect } from "react";
import { FileText, Loader2, Calendar, BookOpen, GraduationCap, Download } from "lucide-react";
import toast from "react-hot-toast";
import { generateStudentPDF } from "@/lib/pdf-report";
import { formatDateShort, getMemorizationTypeLabel, getStatusBadge } from "@/lib/utils";

interface StudentOption {
  id: number;
  nis: string;
  fullName: string;
  class: { name: string } | null;
}

interface ReportData {
  student: {
    id: number;
    nis: string;
    fullName: string;
    gender: string;
    className: string;
    teacherName: string;
  };
  stats: {
    totalZiyadah: number;
    totalMurajaah: number;
    totalQiraah: number;
    averageQiraahScore: number | null;
  };
  memorizations: any[];
}

export default function AdminReportsPage() {
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Load students for dropdown
  useEffect(() => {
    fetch("/api/admin/students?limit=200")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStudents(data.data);
        } else {
          toast.error("Gagal memuat daftar santri");
        }
      })
      .catch(() => toast.error("Koneksi bermasalah saat memuat santri"))
      .finally(() => setIsLoadingStudents(false));
  }, []);

  // Fetch report data
  const handleFetchReport = async (studentId: string = selectedStudentId) => {
    if (!studentId) return;
    setIsLoadingReport(true);
    try {
      let url = `/api/reports/student-progress?studentId=${studentId}`;
      if (startDate) url += `&startDate=${startDate}`;
      if (endDate) url += `&endDate=${endDate}`;
      
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setReportData(data.data);
      } else {
        toast.error(data.message || "Gagal memuat perkembangan hafalan");
      }
    } catch {
      toast.error("Terjadi kesalahan server saat memuat perkembangan hafalan");
    } finally {
      setIsLoadingReport(false);
    }
  };

  // Trigger report when student, start date or end date changes
  useEffect(() => {
    if (selectedStudentId) {
      handleFetchReport();
    } else {
      setReportData(null);
    }
  }, [selectedStudentId, startDate, endDate]);

  const handlePrintPDF = () => {
    if (!reportData) return;
    setIsGeneratingPDF(true);
    try {
      generateStudentPDF(reportData, {
        start: startDate || undefined,
        end: endDate || undefined,
      });
      toast.success("Rapor PDF berhasil diunduh");
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error("Gagal mencetak rapor PDF");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
          Laporan Perkembangan Hafalan
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Cetak rapor dan rekapitulasi setoran hafalan Al-Qur&apos;an santri.
        </p>
      </div>

      {/* Filter Card */}
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Select Student */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-emerald-500" />
              Pilih Santri
            </label>
            {isLoadingStudents ? (
              <div className="h-11 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center px-3 gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                <span className="text-xs text-zinc-500">Memuat santri...</span>
              </div>
            ) : (
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
              >
                <option value="">-- Pilih Santri --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.class?.name || "Tanpa Kelas"})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Start Date */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-500" />
              Mulai Tanggal
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
            />
          </div>

          {/* End Date */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-500" />
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>
      </div>

      {/* Report Content */}
      {isLoadingReport ? (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Menyusun laporan perkembangan santri...
          </p>
        </div>
      ) : !reportData ? (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-16 flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-full mb-4">
            <FileText className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
            Pilih Santri Terlebih Dahulu
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm">
            Gunakan filter di atas untuk memilih santri dan menentukan rentang waktu pelaporan. Laporan pratinjau dan unduhan PDF akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col gap-1.5 shadow-sm">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Ziyadah</span>
              <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
                {reportData.stats.totalZiyadah} <span className="text-sm font-medium text-zinc-400">Setoran</span>
              </span>
            </div>
            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col gap-1.5 shadow-sm">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Muraja&apos;ah</span>
              <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
                {reportData.stats.totalMurajaah} <span className="text-sm font-medium text-zinc-400">Setoran</span>
              </span>
            </div>
            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col gap-1.5 shadow-sm">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Qira&apos;ah</span>
              <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
                {reportData.stats.totalQiraah} <span className="text-sm font-medium text-zinc-400">Setoran</span>
              </span>
            </div>
            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col gap-1.5 shadow-sm">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Avg Qira&apos;ah Score</span>
              <span className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
                {reportData.stats.averageQiraahScore !== null ? reportData.stats.averageQiraahScore : "—"}
              </span>
            </div>
          </div>

          {/* Preview Logs Table */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
            <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 font-poppins flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-emerald-500" />
                  Pratinjau Rapor Hafalan
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Menampilkan setoran hafalan santri {reportData.student.fullName} ({reportData.student.nis})
                </p>
              </div>
              
              <button
                onClick={handlePrintPDF}
                disabled={isGeneratingPDF}
                className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-sm transition-all disabled:opacity-75"
              >
                {isGeneratingPDF ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Mencetak...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Unduh PDF
                  </>
                )}
              </button>
            </div>

            {reportData.memorizations.length === 0 ? (
              <div className="p-12 text-center text-zinc-500">
                Tidak ada data setoran hafalan yang tercatat untuk rentang waktu ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="bg-zinc-50 dark:bg-zinc-950/50 border-b border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold">
                      <th className="px-6 py-4">Tanggal</th>
                      <th className="px-6 py-4">Jenis</th>
                      <th className="px-6 py-4">Surah & Ayat</th>
                      <th className="px-6 py-4 text-center">Status</th>
                      <th className="px-6 py-4 text-center">Nilai</th>
                      <th className="px-6 py-4 max-w-xs">Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.memorizations.map((m) => {
                      const detail = m.details?.[0] || {};
                      return (
                        <tr
                          key={m.id}
                          className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-950/30 transition-colors"
                        >
                          <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                            {formatDateShort(m.date)}
                          </td>
                          <td className="px-6 py-4 font-medium">
                            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
                              {getMemorizationTypeLabel(m.type)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {detail.surah ? (
                              <div>
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{detail.surah}</span>
                                <span className="text-zinc-500 text-xs ml-1">(Ayat {detail.startVerse}-{detail.endVerse})</span>
                              </div>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusBadge(m.status).variant === 'success' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400'}`}>
                              {getStatusBadge(m.status).label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center font-bold text-zinc-800 dark:text-zinc-200">
                            {detail.score !== null && detail.score !== undefined
                              ? `${detail.score} (${detail.grade || "-"})`
                              : "—"}
                          </td>
                          <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400 max-w-xs truncate" title={m.notes || ""}>
                            {m.notes || "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
