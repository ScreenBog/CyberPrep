import { ROADMAP_PHASES, ROADMAP_TASKS } from "@/data/roadmap";
import { getLevelFromXp } from "@/lib/achievements";
import { formatPercent } from "@/lib/utils";
import type { CustomTask, ProgressStats, Task } from "@/types";

export function getAllTasks(customTasks: CustomTask[] = []): Task[] {
  const custom: Task[] = customTasks.map((ct) => ({
    id: ct.id,
    phase_id: ct.phase_id ?? "custom",
    title: ct.title,
    description: ct.description,
    type: ct.type,
    xp_reward: ct.xp_reward,
    order_index: 999,
    estimated_hours: ct.estimated_hours,
  }));
  return [...ROADMAP_TASKS, ...custom];
}

export function computeXp(completedIds: Set<string>, tasks: Task[]): number {
  return tasks
    .filter((t) => completedIds.has(t.id))
    .reduce((sum, t) => sum + t.xp_reward, 0);
}

export function computeProgress(
  completedTaskIds: string[],
  customTasks: CustomTask[] = [],
  streakDays = 0
): ProgressStats {
  const completedIds = new Set(completedTaskIds);
  const allTasks = getAllTasks(customTasks);
  const completedTasks = allTasks.filter((t) => completedIds.has(t.id)).length;
  const xp = computeXp(completedIds, allTasks);

  const phaseProgress = ROADMAP_PHASES.map((phase) => {
    const tasks = allTasks.filter((t) => t.phase_id === phase.id);
    const completed = tasks.filter((t) => completedIds.has(t.id)).length;
    return {
      phaseId: phase.id,
      title: phase.title,
      completed,
      total: tasks.length,
      percent: formatPercent(completed, tasks.length),
    };
  });

  const customPhaseTasks = allTasks.filter((t) => t.phase_id === "custom");
  if (customPhaseTasks.length > 0) {
    const completed = customPhaseTasks.filter((t) => completedIds.has(t.id)).length;
    phaseProgress.push({
      phaseId: "custom",
      title: "Мои задания",
      completed,
      total: customPhaseTasks.length,
      percent: formatPercent(completed, customPhaseTasks.length),
    });
  }

  return {
    totalTasks: allTasks.length,
    completedTasks,
    percent: formatPercent(completedTasks, allTasks.length),
    xp,
    level: getLevelFromXp(xp),
    streakDays,
    completedTaskIds: Array.from(completedIds),
    phaseProgress,
  };
}

export function applyToggle(
  stats: ProgressStats,
  taskId: string,
  completed: boolean,
  customTasks: CustomTask[] = []
): { stats: ProgressStats; completedIds: string[] } {
  const ids = new Set(stats.completedTaskIds ?? []);
  if (completed) {
    ids.add(taskId);
  } else {
    ids.delete(taskId);
  }
  const completedIds = Array.from(ids);
  return {
    stats: computeProgress(completedIds, customTasks, stats.streakDays),
    completedIds,
  };
}