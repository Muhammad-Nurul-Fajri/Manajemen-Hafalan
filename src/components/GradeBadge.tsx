// src/components/GradeBadge.tsx
import React from "react";

/**
 * GradeBadge renders a colored badge based on the provided grade.
 * Grades follow the standard A‑E scheme.
 */
interface GradeBadgeProps {
  grade: string; // Expected values: "A", "B", "C", "D", "E"
}

const gradeColors: Record<string, string> = {
  A: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400",
  B: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400",
  C: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400",
  D: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400",
  E: "bg-gray-100 text-gray-700 dark:bg-gray-900/50 dark:text-gray-400",
};

export default function GradeBadge({ grade }: GradeBadgeProps) {
  const classes = gradeColors[grade?.toUpperCase()] ?? gradeColors["E"];
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${classes}`}> {grade?.toUpperCase()} </span>
  );
}
