"use client";

import { useAuthStore, AuthState } from "@/store/auth-store";
import { useUIStore, UIState } from "@/store/ui-store";
import { LogOut, Menu, User as UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";

export function Topbar() {
  const user = useAuthStore((state: AuthState) => state.user);
  const clearAuth = useAuthStore((state: AuthState) => state.clearAuth);
  const toggleSidebar = useUIStore((state: UIState) => state.toggleSidebar);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      clearAuth();
      toast.success("Berhasil keluar");
      router.push("/login");
    } catch {
      toast.error("Gagal keluar");
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <button 
        type="button" 
        className="-m-2.5 p-2.5 text-zinc-700 dark:text-zinc-300 lg:hidden" 
        onClick={toggleSidebar}
      >
        <span className="sr-only">Buka sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1"></div>
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          
          {/* Notification bell could go here */}

          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-zinc-200 dark:lg:bg-zinc-800" aria-hidden="true" />

          {/* Profile link */}
          <Link href="/profile" className="group relative flex items-center gap-x-4 hover:opacity-80 transition-opacity">
            <div className="flex flex-col text-right hidden sm:block">
              <span className="text-sm font-semibold leading-6 text-zinc-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {user?.name || "Pengguna"}
              </span>
              <span className="text-xs leading-4 text-emerald-600 dark:text-emerald-400 font-medium">
                {user?.role === "ADMIN" ? "Administrator" : user?.role === "USTADZ" ? "Ustadz" : "Orang Tua"}
              </span>
            </div>
            
            <div className="h-9 w-9 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center border border-emerald-200 dark:border-emerald-800 group-hover:border-emerald-400 transition-colors overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <UserIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>
          </Link>

          <button
            onClick={handleLogout}
            className="ml-2 p-2 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            title="Keluar"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
