// src/components/UstadzDashboardCharts.tsx
"use client";

import React, { useEffect, useState } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from "recharts";

interface ChartProps {
  typeData: { name: string; jumlah: number }[];
  statusData: { name: string; jumlah: number }[];
}

const COLORS = ["#10b981", "#ef4444", "#3b82f6", "#f59e0b"];

export default function UstadzDashboardCharts({ typeData, statusData }: ChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-[250px] w-full bg-zinc-50 dark:bg-zinc-950 animate-pulse rounded-2xl" />
    );
  }

  const isStatusDataEmpty = statusData.every(d => d.jumlah === 0);
  const isTypeDataEmpty = typeData.every(d => d.jumlah === 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Distribusi Jenis Setoran */}
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div>
          <h3 className="font-semibold text-zinc-800 dark:text-zinc-200 font-poppins">
            Distribusi Jenis Setoran
          </h3>
          <p className="text-xs text-zinc-500">Jumlah setoran berdasarkan kategori Ziyadah, Muraja&apos;ah, dan Qira&apos;ah.</p>
        </div>
        <div className="h-[250px] w-full flex items-center justify-center">
          {isTypeDataEmpty ? (
            <p className="text-zinc-500 text-sm">Tidak ada data setoran</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "rgba(255,255,255,0.9)", border: "1px solid #e5e7eb", borderRadius: "12px" }}
                  labelStyle={{ fontWeight: "bold", color: "#1f2937" }}
                />
                <Bar dataKey="jumlah" radius={[6, 6, 0, 0]}>
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Chart 2: Status Kelulusan */}
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div>
          <h3 className="font-semibold text-zinc-800 dark:text-zinc-200 font-poppins">
            Status Kelulusan Setoran
          </h3>
          <p className="text-xs text-zinc-500">Perbandingan jumlah setoran yang Lulus vs Mengulang.</p>
        </div>
        <div className="h-[250px] w-full flex items-center justify-center">
          {isStatusDataEmpty ? (
            <p className="text-zinc-500 text-sm">Tidak ada data kelulusan</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="jumlah"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === "Lulus" ? "#10b981" : "#ef4444"} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "rgba(255,255,255,0.9)", border: "1px solid #e5e7eb", borderRadius: "12px" }}
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
