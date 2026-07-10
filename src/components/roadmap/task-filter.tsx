"use client";

import { cn } from "@/lib/utils";
import type { TaskFilter } from "@/types";
import { BookOpen, Code, HelpCircle, LayoutGrid, Rocket } from "lucide-react";

import type { ElementType } from "react";

const FILTERS: { id: TaskFilter; label: string; icon: ElementType }[] = [
  { id: "all", label: "Все", icon: LayoutGrid },
  { id: "theory", label: "Теория", icon: BookOpen },
  { id: "practice", label: "Практика", icon: Code },
  { id: "quiz", label: "Тесты", icon: HelpCircle },
  { id: "project", label: "Проекты", icon: Rocket },
];

interface TaskFilterBarProps {
  value: TaskFilter;
  onChange: (filter: TaskFilter) => void;
  counts?: Partial<Record<TaskFilter, number>>;
}

export function TaskFilterBar({ value, onChange, counts }: TaskFilterBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map((f) => {
        const Icon = f.icon;
        const count = counts?.[f.id];
        return (
          <button
            key={f.id}
            onClick={() => onChange(f.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200",
              value === f.id
                ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-sm shadow-cyan-500/10"
                : "bg-slate-800/50 text-slate-400 border border-slate-700/80 hover:border-slate-600 hover:text-slate-300"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {f.label}
            {count !== undefined && (
              <span className="ml-0.5 text-xs opacity-70">{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}