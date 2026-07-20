import { FileText } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "Laporan - SIMHAQ" };

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
          Laporan Sistem
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Pusat unduhan laporan dan statistik hafalan pondok pesantren.
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
         <EmptyState 
            title="Modul Laporan Dalam Pengembangan" 
            description="Fitur cetak rekapitulasi nilai dalam format PDF dan ekspor data ke Excel akan segera tersedia pada versi berikutnya."
            icon={<FileText className="w-10 h-10 text-emerald-500" />}
         />
      </div>
    </div>
  );
}
