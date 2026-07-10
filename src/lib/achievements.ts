import type { UserLevel } from "@/types";

export const LEVEL_THRESHOLDS: Record<UserLevel, { min: number; label: string; emoji: string }> = {
  novice: { min: 0, label: "Новичок", emoji: "🌱" },
  practitioner: { min: 500, label: "Практик", emoji: "⚡" },
  advanced: { min: 1500, label: "Продвинутый", emoji: "🛡️" },
};

export function getLevelFromXp(xp: number): UserLevel {
  if (xp >= LEVEL_THRESHOLDS.advanced.min) return "advanced";
  if (xp >= LEVEL_THRESHOLDS.practitioner.min) return "practitioner";
  return "novice";
}

export function getNextLevelXp(level: UserLevel): number | null {
  if (level === "novice") return LEVEL_THRESHOLDS.practitioner.min;
  if (level === "practitioner") return LEVEL_THRESHOLDS.advanced.min;
  return null;
}