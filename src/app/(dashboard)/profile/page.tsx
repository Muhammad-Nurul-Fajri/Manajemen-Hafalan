"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { User, Key, Mail, Shield, Save, Loader2, Phone, Home, FileText } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

interface UserProfileData {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar: string | null;
  teacherProfile?: {
    nip: string | null;
    gender: string;
    phone: string | null;
    address: string | null;
  };
  parentProfile?: {
    fatherName: string;
    motherName: string | null;
    phone: string | null;
    address: string | null;
  };
}

export default function UnifiedProfilePage() {
  const authUser = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [profile, setProfile]       = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading]   = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Profile Form state
  const [name, setName]         = useState("");
  const [phone, setPhone]       = useState("");
  const [address, setAddress]   = useState("");
  const [motherName, setMotherName] = useState("");

  // Password Form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword]         = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/auth/profile");
        const data = await res.json();
        if (data.success) {
          setProfile(data.data);
          setName(data.data.name || "");
          if (data.data.teacherProfile) {
            setPhone(data.data.teacherProfile.phone || "");
            setAddress(data.data.teacherProfile.address || "");
          } else if (data.data.parentProfile) {
            setPhone(data.data.parentProfile.phone || "");
            setAddress(data.data.parentProfile.address || "");
            setMotherName(data.data.parentProfile.motherName || "");
          }
        }
      } catch {
        toast.error("Gagal memuat profil.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address, motherName }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Profil berhasil diperbarui!");
        if (authUser) {
          useAuthStore.getState().updateUser({ name });
        }
      } else {
        toast.error(data.message || "Gagal memperbarui profil.");
      }
    } catch {
      toast.error("Terjadi kesalahan server.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password baru tidak cocok.");
      return;
    }
    setIsChangingPass(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Password berhasil diubah!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data.message || "Gagal mengubah password.");
      }
    } catch {
      toast.error("Terjadi kesalahan server.");
    } finally {
      setIsChangingPass(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  const roleTitle =
    profile?.role === "ADMIN"
      ? "Administrator"
      : profile?.role === "USTADZ"
      ? "Ustadz Pembimbing"
      : "Orang Tua / Wali Santri";

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Profile Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-8 text-white shadow-xl flex items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-3xl font-bold font-poppins shrink-0">
          {profile?.name ? profile.name.slice(0, 2).toUpperCase() : "U"}
        </div>
        <div>
          <h2 className="text-2xl font-bold font-poppins">{profile?.name}</h2>
          <p className="text-sm text-emerald-100 mt-1 flex items-center gap-2">
            <Shield className="w-4 h-4" /> {roleTitle} • {profile?.email}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Personal Details Form */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 font-poppins">Informasi Profil</h3>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Email (Akun)</label>
              <input
                disabled
                value={profile?.email || ""}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-500 text-sm cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Nama Lengkap</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {profile?.role === "PARENT" && (
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Nama Ibu</label>
                <input
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  placeholder="Nama Ibu Kandung"
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}

            {(profile?.role === "USTADZ" || profile?.role === "PARENT") && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">No. HP / WhatsApp</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Alamat</label>
                  <textarea
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Alamat tempat tinggal"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500 resize-none"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isUpdating}
              className="w-full mt-2 bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-70 text-sm"
            >
              {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Simpan Profil
            </button>
          </form>
        </div>

        {/* Security / Password Form */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <Key className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 font-poppins">Keamanan & Password</h3>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Password Saat Ini</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Password Baru</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 6 karakter"
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Konfirmasi Password Baru</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={isChangingPass}
              className="w-full mt-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 font-medium py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-70 text-sm"
            >
              {isChangingPass ? <Loader2 className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
              Ganti Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
