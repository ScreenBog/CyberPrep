"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";
import { BookOpen, Code, HelpCircle, Rocket } from "lucide-react";

const TYPE_ICONS = {
  theory: BookOpen,
  practice: Code,
  quiz: HelpCircle,
  project: Rocket,
};

const TYPE_LABELS = {
  theory: "Теория",
  practice: "Практика",
  quiz: "Тест",
  project: "Проект",
};

interface TaskCheckboxProps {
  task: Task;
  completed: boolean;
  onToggle: (taskId: string, completed: boolean) => void;
  disabled?: boolean;
}

export function TaskCheckbox({ task, completed, onToggle, disabled }: TaskCheckboxProps) {
  const Icon = TYPE_ICONS[task.type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        "group flex items-start gap-4 rounded-lg border p-4 transition-all duration-300",
        completed
          ? "border-emerald-500/30 bg-emerald-500/5"
          : "border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-800/30"
      )}
    >
      <div className="pt-0.5">
        <Checkbox
          checked={completed}
          disabled={disabled}
          onCheckedChange={(checked) => onToggle(task.id, checked === true)}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <motion.span
            className={cn(
              "font-medium transition-all duration-300",
              completed ? "text-slate-500 line-through" : "text-slate-100"
            )}
            animate={completed ? { scale: [1, 1.02, 1] } : {}}
          >
            {task.title}
          </motion.span>
          <Badge variant="secondary" className="gap-1">
            <Icon className="h-3 w-3" />
            {TYPE_LABELS[task.type]}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-slate-400">{task.description}</p>
        <div className="mt-2 flex gap-3 text-xs text-slate-500">
          <span>+{task.xp_reward} XP</span>
          <span>~{task.estimated_hours}ч</span>
        </div>
      </div>

      <AnimatePresence>
        {completed && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            className="text-emerald-400 text-lg"
          >
            ✓
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}