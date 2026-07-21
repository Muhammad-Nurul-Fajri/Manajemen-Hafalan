// src/utils/grade.ts

/**
 * Determine grade based on a numeric score.
 * The thresholds follow typical Islamic memorization grading:
 * - 90‑100: "A" (Excellent)
 * - 80‑89:  "B" (Good)
 * - 70‑79:  "C" (Fair)
 * - 60‑69:  "D" (Passable)
 * - below 60: "E" (Needs Improvement)
 */
export function determineGrade(score: number): string {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "E";
}
