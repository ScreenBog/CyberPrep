"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProgressStats } from "@/types";

async function fetchProgress(): Promise<ProgressStats> {
  const res = await fetch("/api/progress");
  if (!res.ok) throw new Error("Failed to fetch progress");
  return res.json();
}

async function toggleTask(taskId: string, completed: boolean) {
  const res = await fetch(`/api/tasks/${taskId}/toggle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
  if (!res.ok) throw new Error("Failed to toggle task");
  return res.json();
}

export function useProgress() {
  return useQuery({
    queryKey: ["progress"],
    queryFn: fetchProgress,
  });
}

export function useToggleTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, completed }: { taskId: string; completed: boolean }) =>
      toggleTask(taskId, completed),
    onMutate: async ({ taskId, completed }) => {
      await queryClient.cancelQueries({ queryKey: ["progress"] });
      const previous = queryClient.getQueryData<ProgressStats>(["progress"]);

      if (previous) {
        const completedIds = new Set(
          previous.phaseProgress.flatMap(() => [])
        );
        queryClient.setQueryData<ProgressStats>(["progress"], {
          ...previous,
          completedTasks: completed
            ? previous.completedTasks + 1
            : previous.completedTasks - 1,
          percent: Math.round(
            ((completed ? previous.completedTasks + 1 : previous.completedTasks - 1) /
              previous.totalTasks) *
              100
          ),
        });
        void completedIds;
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