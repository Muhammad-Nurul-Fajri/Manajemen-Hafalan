// src/app/(dashboard)/admin/settings/page.tsx
"use client";

import { useState, useEffect } from "react";
import { 
  Settings, 
  Building, 
  Phone, 
  MapPin, 
  User, 
  Calendar, 
  Award, 
  MessageSquare, 
  Loader2, 
  Save 
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

interface SystemSettings {
  institutionName: string;
  subHeader: string;
  address: string;
  phone: string;
  headOfTahfidz: string;
  academicYear: string;
  minPassingScore: number;
  enableWaNotifications: boolean;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings>({
    institutionName: "",
    subHeader: "",
    address: "",
    phone: "",
    headOfTahfidz: "",
    academicYear: "",
    minPassingScore: 70,
    enableWaNotifications: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setSettings(data.data);
        } else {
          toast.error("Gagal memuat pengaturan.");
        }
      })
      .catch(() => toast.error("Koneksi bermasalah saat memuat pengaturan."))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setSettings(data.data);
        toast.success("Pengaturan berhasil disimpan");
      } else {
        toast.error(data.message || "Gagal menyimpan pengaturan");
      }
    } catch {
      toast.error("Terjadi kesalahan koneksi");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (key: keyof SystemSettings, val: any) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-500" />
        <p className="text-zinc-500 text-sm">Memuat Pengaturan...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
          Pengaturan Sistem
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Konfigurasi identitas lembaga, tahun ajaran aktif, dan pengaturan notifikasi WhatsApp.
        </p>
      </div>

      <motion.form 
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Card 1: Identitas Lembaga */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Building className="w-5 h-5 text-emerald-500" />
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 font-poppins">
              Identitas Lembaga
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Nama Yayasan / Lembaga
              </label>
              <input
                type="text"
                value={settings.institutionName}
                onChange={(e) => handleChange("institutionName", e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Sub-Header Rapor
              </label>
              <input
                type="text"
                value={settings.subHeader}
                onChange={(e) => handleChange("subHeader", e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Phone className="w-3 h-3" /> Telepon Lembaga
              </label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <User className="w-3 h-3" /> Kepala Bidang Tahfidz
              </label>
              <input
                type="text"
                value={settings.headOfTahfidz}
                onChange={(e) => handleChange("headOfTahfidz", e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Alamat Lengkap
              </label>
              <textarea
                value={settings.address}
                onChange={(e) => handleChange("address", e.target.value)}
                required
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Pengaturan Akademik */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Calendar className="w-5 h-5 text-emerald-500" />
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 font-poppins">
              Pengaturan Akademik
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                Tahun Ajaran Aktif
              </label>
              <select
                value={settings.academicYear}
                onChange={(e) => handleChange("academicYear", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm appearance-none"
              >
                <option value="2024/2025">2024/2025</option>
                <option value="2025/2026">2025/2026</option>
                <option value="2026/2027">2026/2027</option>
                <option value="2027/2028">2027/2028</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Award className="w-3 h-3" /> Nilai Minimal Kelulusan (KKM)
              </label>
              <input
                type="number"
                value={settings.minPassingScore}
                onChange={(e) => handleChange("minPassingScore", parseInt(e.target.value))}
                required
                min={0}
                max={100}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-emerald-500 transition-all text-zinc-900 dark:text-zinc-100 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Card 3: Integrasi Notifikasi */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <MessageSquare className="w-5 h-5 text-emerald-500" />
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 font-poppins">
              Notifikasi & Integrasi
            </h3>
          </div>

          <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-150 dark:border-zinc-800/80">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                Kirim Notifikasi WhatsApp Ke Orang Tua
              </p>
              <p className="text-xs text-zinc-400">
                Otomatis kirim detail setoran baru ke nomor WhatsApp orang tua terdaftar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleChange("enableWaNotifications", !settings.enableWaNotifications)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                settings.enableWaNotifications ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-800"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.enableWaNotifications ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Simpan Perubahan
              </>
            )}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
