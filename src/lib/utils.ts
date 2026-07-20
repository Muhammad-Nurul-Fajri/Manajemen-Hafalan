import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string, locale = "id-ID"): string {
  return new Date(date).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateShort(date: Date | string, locale = "id-ID"): string {
  return new Date(date).toLocaleDateString(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(date: Date | string, locale = "id-ID"): string {
  return new Date(date).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getGradeFromScore(score: number): {
  grade: string;
  label: string;
  description: string;
  color: string;
} {
  if (score >= 90) {
    return {
      grade: "Mumtaz",
      label: "Excellent",
      description: "Very fluent with almost no mistakes",
      color: "text-emerald-600",
    };
  }
  if (score >= 80) {
    return {
      grade: "Jayyid Jiddan",
      label: "Very Good",
      description: "Minor pronunciation or Tajweed mistakes",
      color: "text-blue-600",
    };
  }
  if (score >= 70) {
    return {
      grade: "Jayyid",
      label: "Good",
      description: "Some mistakes that require improvement",
      color: "text-amber-600",
    };
  }
  return {
    grade: "Maqbul",
    label: "Needs Improvement",
    description: "Needs significant improvement",
    color: "text-red-600",
  };
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function generateRandomToken(length = 64): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export type ApiResponse<T = unknown> = {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
