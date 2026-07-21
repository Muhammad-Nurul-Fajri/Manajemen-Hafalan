"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, Loader2, BookOpen } from "lucide-react";
import { useAuthStore, AuthState } from "@/store/auth-store";
import toast from "react-hot-toast";

const loginSchema = z.object({
  email: z.string().email({ message: "Email tidak valid" }),
  password: z.string().min(6, { message: "Password minimal 6 karakter" }),
  rememberMe: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((state: AuthState) => state.setAuth);
  const clearAuth = useAuthStore((state: AuthState) => state.clearAuth);
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const error = searchParams.get("error");
    if (error) {
      clearAuth();
      if (error === "SessionExpired") {
        toast.error("Sesi Anda telah berakhir. Silakan masuk kembali.");
      } else if (error === "Unauthorized") {
        toast.error("Anda tidak memiliki akses ke halaman tersebut.");
      }
    }
  }, [searchParams, clearAuth]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setAuth(result.data.user, result.data.token);
        toast.success("Login berhasil!");
        
        // Redirect based on role or callback URL
        const callbackUrl = searchParams.get("callbackUrl");
        if (callbackUrl) {
          router.push(callbackUrl);
        } else {
          const role = result.data.user.role.toUpperCase();
          if (role === "ADMIN") router.push("/admin");
          else if (role === "USTADZ") router.push("/ustadz");
          else router.push("/parent");
        }
      } else {
        toast.error(result.message || "Gagal login, periksa kredensial Anda.");
      }
    } catch {
      toast.error("Terjadi kesalahan pada server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">Email</label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-emerald-500 transition-colors">
            <Mail className="w-5 h-5" />
          </div>
          <input 
            type="email" 
            {...form.register("email")}
            className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white/50 dark:bg-zinc-800/50 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${form.formState.errors.email ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20' : 'border-zinc-200 dark:border-zinc-700/50 focus:border-emerald-500'}`}
            placeholder="admin@subulussalam.ac.id"
          />
        </div>
        {form.formState.errors.email && (
          <p className="text-red-500 text-xs ml-1 mt-1">{form.formState.errors.email.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 ml-1">Password</label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-emerald-500 transition-colors">
            <Lock className="w-5 h-5" />
          </div>
          <input 
            type={showPassword ? "text" : "password"}
            {...form.register("password")}
            className={`w-full pl-10 pr-12 py-3 rounded-xl bg-white/50 dark:bg-zinc-800/50 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${form.formState.errors.password ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20' : 'border-zinc-200 dark:border-zinc-700/50 focus:border-emerald-500'}`}
            placeholder="••••••••"
          />
          <button 
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-emerald-600 transition-colors"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {form.formState.errors.password && (
          <p className="text-red-500 text-xs ml-1 mt-1">{form.formState.errors.password.message}</p>
        )}
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer group">
          <div className="relative flex items-center justify-center">
            <input 
              type="checkbox" 
              {...form.register("rememberMe")}
              className="peer appearance-none w-5 h-5 border border-zinc-300 dark:border-zinc-600 rounded cursor-pointer checked:bg-emerald-500 checked:border-emerald-500 transition-all"
            />
            <svg className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="text-sm text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 transition-colors">Ingat saya</span>
        </label>
        <a href="/forgot-password" className="text-sm font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 transition-colors">
          Lupa Password?
        </a>
      </div>

      <button 
        type="submit" 
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium py-3 px-4 rounded-xl shadow-lg shadow-emerald-500/30 transform transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Memproses...</span>
          </>
        ) : (
          <span>Masuk Sekarang</span>
        )}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-zinc-900 dark:to-zinc-950 p-4 overflow-hidden relative">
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
        className="w-full max-w-md z-10"
      >
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 border border-white/40 dark:border-zinc-800/50">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-4">
              <BookOpen className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100 font-poppins">
              SIMHAQ
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1 text-center font-inter">
              Sistem Monitoring Hafalan Al-Qur&apos;an <br/> Pondok Pesantren Subulussalam
            </p>
          </div>

          <Suspense fallback={
            <div className="flex justify-center items-center py-10">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
          }>
            <LoginForm />
          </Suspense>

          <div className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            Belum punya akun Orang Tua?{" "}
            <a href="/register" className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 transition-colors">
              Daftar disini
            </a>
          </div>

          <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-center">
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              Versi 1.0.0 &copy; {new Date().getFullYear()} Pondok Pesantren Subulussalam
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
