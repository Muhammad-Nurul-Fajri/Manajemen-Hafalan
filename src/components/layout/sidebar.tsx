"use client";

import { useAuthStore, AuthState } from "@/store/auth-store";
import { useUIStore, UIState } from "@/store/ui-store";
import { 
  BookOpen, 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  FileText, 
  Bell, 
  Settings,
  BookMarked,
  X,
  UserCheck,
  Building
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

export function MobileSidebar() {
  const isSidebarOpen = useUIStore((state: UIState) => state.isSidebarOpen);
  const closeSidebar = useUIStore((state: UIState) => state.closeSidebar);
  const pathname = usePathname();

  // Close sidebar on route change
  useEffect(() => {
    closeSidebar();
  }, [pathname, closeSidebar]);

  if (!isSidebarOpen) return null;

  return (
    <div className="relative z-50 lg:hidden">
      <div className="fixed inset-0 bg-zinc-900/80 backdrop-blur-sm" onClick={closeSidebar} />
      <div className="fixed inset-0 flex">
        <div className="relative mr-16 flex w-full max-w-xs flex-1">
          <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
            <button type="button" className="-m-2.5 p-2.5" onClick={closeSidebar}>
              <span className="sr-only">Tutup sidebar</span>
              <X className="h-6 w-6 text-white" aria-hidden="true" />
            </button>
          </div>
          <Sidebar />
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state: AuthState) => state.user);
  const role = user?.role?.toUpperCase() || "";

  const adminLinks = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Manajemen Ustadz dan Ustadzah", href: "/admin/teachers", icon: Users },
    { name: "Manajemen Santri", href: "/admin/students", icon: GraduationCap },
    { name: "Manajemen Wali", href: "/admin/parents", icon: UserCheck },
    { name: "Kelas & Kamar", href: "/admin/classes", icon: Building },
    { name: "Hafalan", href: "/admin/memorizations", icon: BookMarked },
    { name: "Laporan", href: "/admin/reports", icon: FileText },
    { name: "Pengaturan", href: "/admin/settings", icon: Settings },
  ];

  const ustadzLinks = [
    { name: "Dashboard", href: "/ustadz", icon: LayoutDashboard },
    { name: "Santri Binaan", href: "/ustadz/my-students", icon: Users },
    { name: "Input Setoran", href: "/ustadz/add-memorization", icon: BookMarked },
    { name: "Laporan", href: "/ustadz/reports", icon: FileText },
  ];

  const parentLinks = [
    { name: "Dashboard", href: "/parent", icon: LayoutDashboard },
    { name: "Perkembangan Anak", href: "/parent/child-progress", icon: BookMarked },
    { name: "Notifikasi", href: "/parent/notifications", icon: Bell },
  ];

  const links = role === "ADMIN" ? adminLinks : role === "USTADZ" ? ustadzLinks : role === "PARENT" ? parentLinks : [];

  return (
    <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-6 pb-4">
      <div className="flex h-16 shrink-0 items-center gap-3 pt-6 pb-2">
        <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 p-2 rounded-xl shadow-md shadow-emerald-500/20">
          <BookOpen className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white font-poppins leading-tight">SIMHAQ</h1>
          <p className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 tracking-wider">SUBULUSSALAM</p>
        </div>
      </div>
      
      <nav className="flex flex-1 flex-col mt-4">
        <ul role="list" className="flex flex-1 flex-col gap-y-2">
          {links.map((link) => {
            const isActive = pathname === link.href || (link.href !== "/admin" && link.href !== "/ustadz" && link.href !== "/parent" && pathname.startsWith(`${link.href}/`));
            
            return (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className={cn(
                    "group flex gap-x-3 rounded-xl p-3 text-sm leading-6 font-semibold transition-all duration-200",
                    isActive
                      ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                  )}
                >
                  <link.icon
                    className={cn(
                      "h-6 w-6 shrink-0 transition-colors",
                      isActive ? "text-white" : "text-zinc-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                    )}
                    aria-hidden="true"
                  />
                  {link.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
