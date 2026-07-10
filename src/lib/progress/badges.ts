import { ROADMAP_PHASES } from "@/data/roadmap";
import type { Achievement, ProgressStats } from "@/types";

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-step",
    title: "Первый шаг",
    description: "Выполни первое задание",
    emoji: "🎯",
    condition: (s) => s.completedTasks >= 1,
  },
  {
    id: "streak-3",
    title: "На волне",
    description: "3 дня подряд",
    emoji: "🔥",
    condition: (s) => s.streakDays >= 3,
  },
  {
    id: "streak-7",
    title: "Дисциплина",
    description: "7 дней подряд",
    emoji: "💪",
    condition: (s) => s.streakDays >= 7,
  },
  {
    id: "xp-500",
    title: "Практик",
    description: "Набери 500 XP",
    emoji: "⚡",
    condition: (s) => s.xp >= 500,
  },
  {
    id: "xp-1500",
    title: "Эксперт",
    description: "Набери 1500 XP",
    emoji: "🛡️",
    condition: (s) => s.xp >= 1500,
  },
  {
    id: "halfway",
    title: "Полпути",
    description: "Выполни 50% заданий",
    emoji: "📈",
    condition: (s) => s.percent >= 50,
  },
  {
    id: "phase-1-done",
    title: "IT-фундамент",
    description: "Заверши фазу «Основы IT»",
    emoji: "💻",
    condition: (s) => {
      const phase = s.phaseProgress.find((p) => p.phaseId === "phase-1");
      return phase ? phase.percent === 100 : false;
    },
  },
  {
    id: "quiz-master",
    title: "Знаток тестов",
    description: "Пройди 3 теста",
    emoji: "🧠",
    condition: (s) => s.completedTasks >= 3,
  },
  {
    id: "completionist",
    title: "Финишер",
    description: "Выполни все задания roadmap",
    emoji: "🏆",
    condition: (s) => s.percent === 100 && s.totalTasks > 0,
  },
];

export function getUnlockedAchievements(stats: ProgressStats): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.condition(stats));
}

export function getAchievementProgress(stats: ProgressStats): {
  unlocked: Achievement[];
  locked: Achievement[];
  total: number;
} {
  const unlocked = getUnlockedAchievements(stats);
  const unlockedIds = new Set(unlocked.map((a) => a.id));
  const locked = ACHIEVEMENTS.filter((a) => !unlockedIds.has(a.id));
  return { unlocked, locked, total: ACHIEVEMENTS.length };
}

export function getPhaseCount(): number {
  return ROADMAP_PHASES.length;
}