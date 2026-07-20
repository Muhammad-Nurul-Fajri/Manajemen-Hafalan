import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string, locale = 'id-ID'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateShort(date: Date | string, locale = 'id-ID'): string {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: Date | string, locale = 'id-ID'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 10) return 'Selamat Pagi'
  if (hour < 15) return 'Selamat Siang'
  if (hour < 18) return 'Selamat Sore'
  return 'Selamat Malam'
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function calculateGrade(score: number): { grade: string; label: string; description: string; color: string } {
  if (score >= 90) {
    return { grade: 'A', label: 'Mumtaz', description: 'Istimewa', color: 'text-emerald-600' }
  }
  if (score >= 80) {
    return { grade: 'B', label: 'Jayyid Jiddan', description: 'Sangat Baik', color: 'text-blue-600' }
  }
  if (score >= 70) {
    return { grade: 'C', label: 'Jayyid', description: 'Baik', color: 'text-amber-600' }
  }
  return { grade: 'D', label: 'Maqbul', description: 'Perlu Peningkatan', color: 'text-red-600' }
}

export function getMemorizationTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    ZIYADAH: 'Ziyadah (Hafalan Baru)',
    MURAJAAH: 'Murajaah (Muraja\'ah)',
    QIRAAH: 'Qira\'ah (Bacaan)',
  }
  return labels[type] || type
}

export function getStatusBadge(status: string): { label: string; variant: 'success' | 'destructive' } {
  if (status === 'PASSED') {
    return { label: 'Lulus', variant: 'success' }
  }
  return { label: 'Tidak Lulus', variant: 'destructive' }
}

export function generatePaginationRange(currentPage: number, totalPages: number): (number | '...')[] {
  const delta = 2
  const range: (number | '...')[] = []
  const rangeWithDots: (number | '...')[] = []
  let l: number | undefined

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
      range.push(i)
    }
  }

  for (const i of range) {
    if (l) {
      if (typeof i === 'number' && i - l === 2) {
        rangeWithDots.push(l + 1)
      } else if (typeof i === 'number' && i - l !== 1) {
        rangeWithDots.push('...')
      }
    }
    rangeWithDots.push(i)
    l = typeof i === 'number' ? i : l
  }

  return rangeWithDots
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function debounce<T extends (...args: any[]) => any>(fn: T, ms: number): T {
  let timer: NodeJS.Timeout
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return ((...args: any[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }) as T
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
