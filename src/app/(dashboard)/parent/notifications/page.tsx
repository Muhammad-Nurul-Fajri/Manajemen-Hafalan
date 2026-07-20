"use client";

import { useState, useEffect } from "react";
import { Bell, Check, AlertCircle } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export default function ParentNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/parent/notifications");
        const data = await res.json();
        if (data.success) {
          setNotifications(data.data);
        }
      } catch {
        toast.error("Gagal memuat notifikasi.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const markAllAsRead = async () => {
    try {
      const res = await fetch("/api/parent/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "MARK_READ_ALL" })
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        toast.success("Semua notifikasi ditandai sudah dibaca");
      }
    } catch {
      toast.error("Gagal menandai notifikasi.");
    }
  };

  const markAsRead = async (id: number) => {
    try {
      const res = await fetch("/api/parent/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      }
    } catch {
      // silent
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-poppins">
            Notifikasi
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Pembaruan terkini seputar perkembangan hafalan ananda.
          </p>
        </div>
        
        {notifications.some(n => !n.isRead) && (
          <button 
            onClick={markAllAsRead}
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:hover:bg-emerald-900/50 px-4 py-2 rounded-lg transition-colors flex items-center gap-2 shadow-sm"
          >
            <Check className="w-4 h-4" /> Tandai Semua Dibaca
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <CardSkeleton /><CardSkeleton />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState 
          title="Tidak ada notifikasi" 
          description="Saat ini belum ada pemberitahuan baru terkait aktivitas ananda."
          icon={<Bell className="w-10 h-10 text-zinc-400" />}
        />
      ) : (
        <div className="space-y-4">
          {notifications.map((n, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={n.id} 
              onMouseEnter={() => { if (!n.isRead) markAsRead(n.id) }}
              className={`p-5 rounded-2xl border transition-all ${
                n.isRead 
                  ? 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800' 
                  : 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800/50 shadow-sm ring-1 ring-emerald-500/20'
              }`}
            >
              <div className="flex gap-4">
                <div className={`mt-1 p-2 rounded-full flex-shrink-0 ${n.isRead ? 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400'}`}>
                  {n.type === 'warning' ? <AlertCircle className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className={`font-semibold ${n.isRead ? 'text-zinc-700 dark:text-zinc-300' : 'text-zinc-900 dark:text-zinc-100'}`}>
                      {n.title}
                    </h3>
                    <span className="text-xs font-medium text-zinc-500 whitespace-nowrap ml-4">
                      {new Date(n.createdAt).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className={`mt-1 text-sm ${n.isRead ? 'text-zinc-500' : 'text-zinc-700 dark:text-zinc-300'}`}>
                    {n.message}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
