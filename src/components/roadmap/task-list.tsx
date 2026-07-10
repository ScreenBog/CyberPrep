"use client";

import { useMemo, useState } from "react";
import { TaskCheckbox } from "@/components/roadmap/task-checkbox";
import { TaskFilterBar } from "@/components/roadmap/task-filter";
import { FadeIn } from "@/components/animations/fade-in";
import { getAllTasks } from "@/lib/progress/compute";
import type { CustomTask, ProgressStats, Task, TaskFilter } from "@/types";

interface TaskListProps {
  progress: ProgressStats;
  onToggle: (taskId: string, completed: boolean) => void;
  onDeleteCustom?: (taskId: string) => void;
  showPhases?: boolean;
  title?: string;
}

export function TaskList({
  progress,
  onToggle,
  onDeleteCustom,
  showPhases = false,
  title = "Задания",
}: TaskListProps) {
  const [filter, setFilter] = useState<TaskFilter>("all");
  const completedIds = new Set(progress.completedTaskIds ?? []);
  const customTasks: CustomTask[] = progress.customTasks ?? [];
  const allTasks = getAllTasks(customTasks);

  const filtered = useMemo(() => {
    if (filter === "all") return allTasks;
    return allTasks.filter((t) => t.type === filter);
  }, [allTasks, filter]);

  const counts = useMemo(() => {
    const c: Partial<Record<TaskFilter, number>> = { all: allTasks.length };
    for (const t of allTasks) {
      c[t.type] = (c[t.type] ?? 0) + 1;
    }
    return c;
  }, [allTasks]);

  if (showPhases) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        <TaskFilterBar value={filter} onChange={setFilter} counts={counts} />
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center">
          Нет заданий в этой категории
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((task, i) => (
            <FadeIn key={task.id} index={i % 5}>
              <TaskCheckbox
                task={task}
                completed={completedIds.has(task.id)}
                onToggle={onToggle}
                isCustom={task.phase_id === "custom"}
                onDelete={task.phase_id === "custom" ? onDeleteCustom : undefined}
              />
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}

export function filterTasksByType(tasks: Task[], filter: TaskFilter): Task[] {
  if (filter === "all") return tasks;
  return tasks.filter((t) => t.type === filter);
}