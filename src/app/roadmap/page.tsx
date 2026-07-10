"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RoadmapPhaseCard } from "@/components/roadmap/roadmap-phase";
import { TaskFilterBar } from "@/components/roadmap/task-filter";
import { AnimatedProgress } from "@/components/animations/animated-progress";
import { FadeIn } from "@/components/animations/fade-in";
import { CustomTaskForm } from "@/components/progress/custom-task-form";
import { ROADMAP_PHASES, ROADMAP_TASKS } from "@/data/roadmap";
import {
  useCompletedSet,
  useProgress,
  useRemoveCustomTask,
  useToggleTask,
} from "@/hooks/use-progress";
import { useTelegram } from "@/lib/telegram/provider";
import type { CustomTask, TaskFilter } from "@/types";

export default function RoadmapPage() {
  const { data: progress, isLoading } = useProgress();
  const toggleMutation = useToggleTask();
  const removeCustom = useRemoveCustomTask();
  const { isTelegram, initData } = useTelegram();
  const [filter, setFilter] = useState<TaskFilter>("all");

  useEffect(() => {
    if (isTelegram && initData) {
      fetch("/api/auth/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData }),
      });
    }
  }, [isTelegram, initData]);

  const completedIds = useCompletedSet(progress);

  const handleToggle = useCallback(
    (taskId: string, completed: boolean) => {
      toggleMutation.mutate({ taskId, completed });
    },
    [toggleMutation]
  );

  const handleDeleteCustom = useCallback(
    (taskId: string) => {
      removeCustom.mutate(taskId);
    },
    [removeCustom]
  );

  const customTasks: CustomTask[] = progress?.customTasks ?? [];
  const allTasks = useMemo(
    () => [...ROADMAP_TASKS, ...customTasks.map((ct) => ({
      id: ct.id,
      phase_id: "custom" as const,
      title: ct.title,
      description: ct.description,
      type: ct.type,
      xp_reward: ct.xp_reward,
      order_index: 999,
      estimated_hours: ct.estimated_hours,
    }))],
    [customTasks]
  );

  const filterCounts = useMemo(() => {
    const c: Partial<Record<TaskFilter, number>> = { all: allTasks.length };
    for (const t of allTasks) {
      c[t.type] = (c[t.type] ?? 0) + 1;
    }
    return c;
  }, [allTasks]);

  const phases = useMemo(() => {
    const list = [...ROADMAP_PHASES];
    if (customTasks.length > 0) {
      list.push({
        id: "custom",
        title: "Мои задания",
        description: "Пользовательские задания",
        month: 0,
        order_index: 99,
      });
    }
    return list;
  }, [customTasks.length]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Roadmap подготовки</h1>
            <p className="mt-2 text-slate-400">
              6 месяцев — от основ IT до поступления в колледж
            </p>
          </div>
          <CustomTaskForm />
        </div>

        {progress && (
          <div className="mt-6">
            <AnimatedProgress value={progress.percent} />
            <p className="mt-2 text-sm text-slate-500">
              {progress.completedTasks} из {progress.totalTasks} заданий ·{" "}
              <span className="font-mono text-cyan-400">{progress.xp} XP</span>
              {progress.streakDays > 0 && (
                <span> · 🔥 {progress.streakDays} дн.</span>
              )}
            </p>
          </div>
        )}

        <div className="mt-6">
          <TaskFilterBar value={filter} onChange={setFilter} counts={filterCounts} />
        </div>
      </FadeIn>

      <div className="mt-10 space-y-8">
        {phases.map((phase, index) => {
          const tasks =
            phase.id === "custom"
              ? customTasks.map((ct) => ({
                  id: ct.id,
                  phase_id: "custom",
                  title: ct.title,
                  description: ct.description,
                  type: ct.type,
                  xp_reward: ct.xp_reward,
                  order_index: 999,
                  estimated_hours: ct.estimated_hours,
                }))
              : ROADMAP_TASKS.filter((t) => t.phase_id === phase.id);

          return (
            <RoadmapPhaseCard
              key={phase.id}
              phase={phase}
              tasks={tasks}
              completedTaskIds={completedIds}
              onToggleTask={handleToggle}
              onDeleteCustom={handleDeleteCustom}
              index={index}
              filter={filter}
            />
          );
        })}
      </div>

      {!isLoading && progress?.percent === 100 && (
        <FadeIn>
          <div className="mt-8 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center">
            <p className="text-2xl mb-2">🏆</p>
            <p className="font-semibold text-emerald-400">Все задания выполнены!</p>
            <p className="text-sm text-slate-400 mt-1">Ты готов к поступлению</p>
          </div>
        </FadeIn>
      )}
    </div>
  );
}