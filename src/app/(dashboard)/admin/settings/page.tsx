import { Settings } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "Pengaturan - SIMHAQ" };

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
          Pengaturan Sistem
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Konfigurasi aplikasi dan data master pondok pesantren.
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
         <EmptyState 
            title="Pengaturan Segera Hadir" 
            description="Konfigurasi tahun ajaran, manajemen kelas, dan pengaturan aplikasi akan ditambahkan pada rilis mendatang."
            icon={<Settings className="w-10 h-10 text-emerald-500" />}
         />
      </div>
    </div>
  );
}
