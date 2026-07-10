"use client";

import { FadeIn } from "@/components/animations/fade-in";
import { AnimatedProgress } from "@/components/animations/animated-progress";
import { TaskCheckbox } from "@/components/roadmap/task-checkbox";
import { filterTasksByType } from "@/components/roadmap/task-list";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { RoadmapPhase, Task, TaskFilter } from "@/types";
import { formatPercent } from "@/lib/utils";

interface RoadmapPhaseCardProps {
  phase: RoadmapPhase;
  tasks: Task[];
  completedTaskIds: Set<string>;
  onToggleTask: (taskId: string, completed: boolean) => void;
  index: number;
  filter?: TaskFilter;
  onDeleteCustom?: (taskId: string) => void;
}

export function RoadmapPhaseCard({
  phase,
  tasks,
  completedTaskIds,
  onToggleTask,
  index,
  filter = "all",
  onDeleteCustom,
}: RoadmapPhaseCardProps) {
  const filteredTasks = filterTasksByType(tasks, filter);
  const completed = tasks.filter((t) => completedTaskIds.has(t.id)).length;
  const percent = formatPercent(completed, tasks.length);

  if (filteredTasks.length === 0 && filter !== "all") return null;

  return (
    <FadeIn index={index}>
      <Card className="overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-cyan-500 to-emerald-500 opacity-60" />
        <CardHeader>
          <div className="flex items-center justify-between">
            <Badge>{phase.month ? `Месяц ${phase.month}` : "Дополнительно"}</Badge>
            <span className="font-mono text-sm text-cyan-400">
              {completed}/{tasks.length}
            </span>
          </div>
          <CardTitle className="text-xl">{phase.title}</CardTitle>
          <CardDescription>{phase.description}</CardDescription>
          <AnimatedProgress value={percent} />
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredTasks.map((task) => (
            <TaskCheckbox
              key={task.id}
              task={task}
              completed={completedTaskIds.has(task.id)}
              onToggle={onToggleTask}
              isCustom={task.phase_id === "custom"}
              onDelete={task.phase_id === "custom" ? onDeleteCustom : undefined}
            />
          ))}
        </CardContent>
      </Card>
    </FadeIn>
  );
}