"use client";

import { useCallback } from "react";
import { RoadmapPhaseCard } from "@/components/roadmap/roadmap-phase";
import { AnimatedProgress } from "@/components/animations/animated-progress";
import { FadeIn } from "@/components/animations/fade-in";
import { ROADMAP_PHASES, ROADMAP_TASKS } from "@/data/roadmap";
import { useProgress, useToggleTask } from "@/hooks/use-progress";
import { useTelegram } from "@/lib/telegram/provider";
import { useEffect } from "react";

export default function RoadmapPage() {
  const { data: progress, isLoading } = useProgress();
  const toggleMutation = useToggleTask();
  const { isTelegram, initData } = useTelegram();

  useEffect(() => {
    if (isTelegram && initData) {
      fetch("/api/auth/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData }),
      });
    }
  }, [isTelegram, initData]);

  const completedIds = new Set(progress?.completedTaskIds ?? []);

  const handleToggle = useCallback(
    (taskId: string, completed: boolean) => {
      toggleMutation.mutate({ taskId, completed });
    },
    [toggleMutation]
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <FadeIn>
        <h1 className="text-3xl font-bold">Roadmap подготовки</h1>
        <p className="mt-2 text-slate-400">
          6 месяцев — от основ IT до поступления в колледж
        </p>
        {!isLoading && progress && (
          <div className="mt-6">
            <AnimatedProgress value={progress.percent} />
            <p className="mt-2 text-sm text-slate-500">
              {progress.completedTasks} из {progress.totalTasks} заданий · {progress.xp} XP
            </p>
          </div>
        )}
      </FadeIn>

      <div className="mt-10 space-y-8">
        {ROADMAP_PHASES.map((phase, index) => {
          const tasks = ROADMAP_TASKS.filter((t) => t.phase_id === phase.id);
          return (
            <RoadmapPhaseCard
              key={phase.id}
              phase={phase}
              tasks={tasks}
              completedTaskIds={completedIds}
              onToggleTask={handleToggle}
              index={index}
            />
          );
        })}
      </div>
    </div>
  );
}