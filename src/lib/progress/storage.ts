import type { CustomTask, LocalProgress } from "@/types";

const STORAGE_KEY = "cyberprep_progress";

const DEFAULT: LocalProgress = {
  completedTaskIds: [],
  customTasks: [],
  streakDays: 0,
  lastActiveDate: null,
  updatedAt: 0,
};

export function loadLocalProgress(): LocalProgress {
  if (typeof window === "undefined") return DEFAULT;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT;
    return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT;
  }
}

export function saveLocalProgress(data: LocalProgress): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...data, updatedAt: Date.now() })
  );
}

export function updateStreak(current: LocalProgress): LocalProgress {
  const today = new Date().toISOString().slice(0, 10);
  if (current.lastActiveDate === today) return current;

  let streakDays = 1;
  if (current.lastActiveDate) {
    const last = new Date(current.lastActiveDate);
    const now = new Date(today);
    const diffDays = Math.round(
      (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
    );
    streakDays = diffDays === 1 ? current.streakDays + 1 : 1;
  }

  return { ...current, streakDays, lastActiveDate: today };
}

export function toggleLocalTask(
  taskId: string,
  completed: boolean
): LocalProgress {
  const current = loadLocalProgress();
  const ids = new Set(current.completedTaskIds);

  if (completed) {
    ids.add(taskId);
  } else {
    ids.delete(taskId);
  }

  const withStreak = completed ? updateStreak(current) : current;

  const updated: LocalProgress = {
    ...withStreak,
    completedTaskIds: Array.from(ids),
  };
  saveLocalProgress(updated);
  return updated;
}

export function addCustomTask(task: Omit<CustomTask, "id" | "created_at">): CustomTask {
  const current = loadLocalProgress();
  const newTask: CustomTask = {
    ...task,
    id: `custom-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  const updated: LocalProgress = {
    ...current,
    customTasks: [...current.customTasks, newTask],
  };
  saveLocalProgress(updated);
  return newTask;
}

export function removeCustomTask(taskId: string): LocalProgress {
  const current = loadLocalProgress();
  const updated: LocalProgress = {
    ...current,
    customTasks: current.customTasks.filter((t) => t.id !== taskId),
    completedTaskIds: current.completedTaskIds.filter((id) => id !== taskId),
  };
  saveLocalProgress(updated);
  return updated;
}

export function mergeProgress(
  local: LocalProgress,
  remote: { completedTaskIds?: string[]; streakDays?: number }
): LocalProgress {
  const remoteIds = remote.completedTaskIds ?? [];
  const mergedIds = Array.from(
    new Set([...local.completedTaskIds, ...remoteIds])
  );
  return {
    ...local,
    completedTaskIds: mergedIds,
    streakDays: Math.max(local.streakDays, remote.streakDays ?? 0),
  };
}