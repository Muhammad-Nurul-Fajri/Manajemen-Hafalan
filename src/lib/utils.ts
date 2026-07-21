import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function formatDate(date: Date | string, locale: string = 'en-US', options?: Intl.DateTimeFormatOptions) {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale, options);
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function formatDateShort(date: Date | string) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getMemorizationTypeLabel(type: string) {
  switch (type?.toUpperCase()) {
    case "ZIYADAH":
      return "Ziyadah";
    case "MURAJAAH":
      return "Murajaah";
    case "QIRAAH":
      return "Qira'ah";
    default:
      return type || "";
  }
}

export function getStatusBadge(status: string) {
  if (status === "PASSED") {
    return { label: "Lulus", variant: "success" };
  }
  return { label: "Mengulang", variant: "danger" };
}

export function calculateGrade(score: number): { label: string; variant: "success" | "warning" | "danger" } {
  if (score >= 90) {
    return { label: "Mumtaz", variant: "success" };
  } else if (score >= 80) {
    return { label: "Jayyid Jiddan", variant: "success" };
  } else if (score >= 70) {
    return { label: "Jayyid", variant: "warning" };
  } else {
    return { label: "Maqbul / Kurang", variant: "danger" };
  }
}

