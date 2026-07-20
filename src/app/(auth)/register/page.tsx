"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, Loader2, BookOpen, User, Phone, Home, Heart } from "lucide-react";
import toast from "react-hot-toast";

const registerSchema = z.object({
  email: z.string().email({ message: "Email tidak valid" }),
  password: z.string().min(6, { message: "Password minimal 6 karakter" }),
  name: z.string().min(2, { message: "Nama lengkap minimal 2 karakter" }),
  fatherName: z.string().min(2, { message: "Nama ayah minimal 2 karakter" }),
  motherName: z.string().optional(),
  phone: z.string().min(8, { message: "Nomor telepon minimal 8 karakter" }),
  address: z.string().min(5, { message: "Alamat minimal 5 karakter" }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
      fatherName: "",
      motherName: "",
      phone: "",
      address: "",
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast.success("Registrasi berhasil! Silakan masuk.");
        router.push("/login");
      } else {
        toast.error(result.message || "Gagal registrasi.");
      }
    } catch {
      toast.error("Terjadi kesalahan pada server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-zinc-900 dark:to-zinc-950 p-4 overflow-y-auto relative">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[10%] -right-[5%] w-[40%] h-[40%] rounded-full bg-emerald-400/20 dark:bg-emerald-900/20 blur-3xl"></div>
        <div className="absolute top-[20%] -left-[10%] w-[30%] h-[50%] rounded-full bg-teal-400/20 dark:bg-teal-900/20 blur-3xl"></div>
        <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[40%] rounded-full bg-emerald-300/20 dark:bg-emerald-800/20 blur-3xl"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-lg z-10 my-8"
      >
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/40 dark:border-zinc-800/50">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-4">
              <BookOpen className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100 font-poppins">
              Pendaftaran Orang Tua
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1 text-center font-inter">
              Sistem Monitoring Hafalan Al-Qur&apos;an (SIMHAQ) <br/> Pondok Pesantren Subulussalam
            </p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">Nama Lengkap</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-emerald-500 transition-colors">
                    <User className="w-4.5 h-4.5" />
                  </div>
                  <input 
                    type="text" 
                    {...form.register("name")}
                    className={`w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/50 dark:bg-zinc-800/50 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${form.formState.errors.name ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-200 dark:border-zinc-700/50 focus:border-emerald-500'}`}
                    placeholder="Nama Orang Tua"
                  />
                </div>
                {form.formState.errors.name && (
                  <p className="text-red-500 text-xs ml-1 mt-1">{form.formState.errors.name.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-emerald-500 transition-colors">
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <input 
                    type="email" 
                    {...form.register("email")}
                    className={`w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/50 dark:bg-zinc-800/50 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${form.formState.errors.email ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-200 dark:border-zinc-700/50 focus:border-emerald-500'}`}
                    placeholder="nama@email.com"
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="text-red-500 text-xs ml-1 mt-1">{form.formState.errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Father Name */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">Nama Ayah</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-emerald-500 transition-colors">
                    <User className="w-4.5 h-4.5" />
                  </div>
                  <input 
                    type="text" 
                    {...form.register("fatherName")}
                    className={`w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/50 dark:bg-zinc-800/50 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${form.formState.errors.fatherName ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-200 dark:border-zinc-700/50 focus:border-emerald-500'}`}
                    placeholder="Nama Ayah"
                  />
                </div>
                {form.formState.errors.fatherName && (
                  <p className="text-red-500 text-xs ml-1 mt-1">{form.formState.errors.fatherName.message}</p>
                )}
              </div>

              {/* Mother Name */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">Nama Ibu (Opsional)</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-emerald-500 transition-colors">
                    <Heart className="w-4.5 h-4.5" />
                  </div>
                  <input 
                    type="text" 
                    {...form.register("motherName")}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 focus:border-emerald-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    placeholder="Nama Ibu"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Phone */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">Nomor Telepon/WA</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-emerald-500 transition-colors">
                    <Phone className="w-4.5 h-4.5" />
                  </div>
                  <input 
                    type="text" 
                    {...form.register("phone")}
                    className={`w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/50 dark:bg-zinc-800/50 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${form.formState.errors.phone ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-200 dark:border-zinc-700/50 focus:border-emerald-500'}`}
                    placeholder="0812xxxxxxxx"
                  />
                </div>
                {form.formState.errors.phone && (
                  <p className="text-red-500 text-xs ml-1 mt-1">{form.formState.errors.phone.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-emerald-500 transition-colors">
                    <Lock className="w-4.5 h-4.5" />
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"}
                    {...form.register("password")}
                    className={`w-full pl-9 pr-10 py-2.5 rounded-xl bg-white/50 dark:bg-zinc-800/50 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${form.formState.errors.password ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-200 dark:border-zinc-700/50 focus:border-emerald-500'}`}
                    placeholder="••••••••"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-emerald-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
                {form.formState.errors.password && (
                  <p className="text-red-500 text-xs ml-1 mt-1">{form.formState.errors.password.message}</p>
                )}
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">Alamat Lengkap</label>
              <div className="relative group">
                <div className="absolute top-3 left-0 pl-3 flex items-start pointer-events-none text-zinc-400 group-focus-within:text-emerald-500 transition-colors">
                  <Home className="w-4.5 h-4.5" />
                </div>
                <textarea 
                  {...form.register("address")}
                  rows={2}
                  className={`w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/50 dark:bg-zinc-800/50 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none ${form.formState.errors.address ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-200 dark:border-zinc-700/50 focus:border-emerald-500'}`}
                  placeholder="Alamat Lengkap Rumah"
                />
              </div>
              {form.formState.errors.address && (
                <p className="text-red-500 text-xs ml-1 mt-1">{form.formState.errors.address.message}</p>
              )}
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium py-3 px-4 rounded-xl shadow-lg shadow-emerald-500/30 transform transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Mendaftarkan...</span>
                </>
              ) : (
                <span>Daftar Sekarang</span>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            Sudah punya akun?{" "}
            <a href="/login" className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 transition-colors">
              Masuk disini
            </a>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-center">
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              Versi 1.0.0 &copy; {new Date().getFullYear()} Pondok Pesantren Subulussalam
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
