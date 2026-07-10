"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { applyToggle, computeProgress } from "@/lib/progress/compute";
import {
  addCustomTask,
  loadLocalProgress,
  removeCustomTask,
  saveLocalProgress,
  toggleLocalTask,
} from "@/lib/progress/storage";
import type { CustomTask, ProgressStats } from "@/types";

async function fetchRemoteProgress(): Promise<Partial<ProgressStats> | null> {
  try {
    const res = await fetch("/api/progress");
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function syncToggleToServer(taskId: string, completed: boolean): Promise<void> {
  try {
    await fetch(`/api/tasks/${taskId}/toggle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
  } catch {
    // Local progress is source of truth; server sync is best-effort
  }
}

function buildStats(): ProgressStats {
  const local = loadLocalProgress();
  return {
    ...computeProgress(local.completedTaskIds, local.customTasks, local.streakDays),
    customTasks: local.customTasks,
  };
}

export function useProgress() {
  return useQuery({
    queryKey: ["progress"],
    queryFn: async (): Promise<ProgressStats> => {
      const local = loadLocalProgress();
      const remote = await fetchRemoteProgress();

      if (remote?.completedTaskIds?.length) {
        const mergedIds = Array.from(
          new Set([...local.completedTaskIds, ...remote.completedTaskIds])
        );
        const merged = {
          ...local,
          completedTaskIds: mergedIds,
          streakDays: Math.max(local.streakDays, remote.streakDays ?? 0),
        };
        saveLocalProgress(merged);
        return {
          ...computeProgress(mergedIds, merged.customTasks, merged.streakDays),
          customTasks: merged.customTasks,
        };
      }

      return buildStats();
    },
    staleTime: 5_000,
    placeholderData: buildStats,
  });
}

export function useToggleTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, completed }: { taskId: string; completed: boolean }) => {
      toggleLocalTask(taskId, completed);
      await syncToggleToServer(taskId, completed);
      return buildStats();
    },
    onMutate: async ({ taskId, completed }) => {
      await queryClient.cancelQueries({ queryKey: ["progress"] });
      const previous = queryClient.getQueryData<ProgressStats>(["progress"]);
      const local = loadLocalProgress();

      if (previous) {
        const { stats } = applyToggle(previous, taskId, completed, local.customTasks);
        queryClient.setQueryData<ProgressStats>(["progress"], {
          ...stats,
          customTasks: local.customTasks,
        });
      }

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["progress"], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["progress"] });
    },
  });
}

export function useAddCustomTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (task: Omit<CustomTask, "id" | "created_at">) => {
      addCustomTask(task);
      return buildStats();
    },
    onSuccess: (stats) => {
      queryClient.setQueryData(["progress"], stats);
    },
  });
}

export function useRemoveCustomTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskId: string) => {
      removeCustomTask(taskId);
      return buildStats();
    },
    onSuccess: (stats) => {
      queryClient.setQueryData(["progress"], stats);
    },
  });
}

export function useTaskFilter(tasks: import("@/types").Task[], filter: import("@/types").TaskFilter) {
  return useMemo(() => {
    if (filter === "all") return tasks;
    return tasks.filter((t) => t.type === filter);
  }, [tasks, filter]);
}

export function useCompletedSet(progress: ProgressStats | undefined) {
  return useMemo(
    () => new Set(progress?.completedTaskIds ?? []),
    [progress?.completedTaskIds]
  );
}

export function useToggleHandler() {
  const toggleMutation = useToggleTask();
  return useCallback(
    (taskId: string, completed: boolean) => {
      toggleMutation.mutate({ taskId, completed });
    },
    [toggleMutation]
  );
}