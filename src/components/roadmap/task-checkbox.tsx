"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";
import { BookOpen, Code, HelpCircle, Rocket, Sparkles, Trash2 } from "lucide-react";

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

const TYPE_COLORS = {
  theory: "from-blue-500/20 to-blue-600/5 border-blue-500/20",
  practice: "from-cyan-500/20 to-cyan-600/5 border-cyan-500/20",
  quiz: "from-purple-500/20 to-purple-600/5 border-purple-500/20",
  project: "from-amber-500/20 to-amber-600/5 border-amber-500/20",
};

interface TaskCheckboxProps {
  task: Task;
  completed: boolean;
  onToggle: (taskId: string, completed: boolean) => void;
  disabled?: boolean;
  isCustom?: boolean;
  onDelete?: (taskId: string) => void;
}

export function TaskCheckbox({
  task,
  completed,
  onToggle,
  disabled,
  isCustom,
  onDelete,
}: TaskCheckboxProps) {
  const Icon = TYPE_ICONS[task.type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.005 }}
      className={cn(
        "group relative flex items-start gap-4 rounded-xl border p-4 transition-all duration-300",
        "bg-gradient-to-br",
        completed
          ? "border-emerald-500/40 bg-emerald-500/5 shadow-sm shadow-emerald-500/5"
          : cn(TYPE_COLORS[task.type], "hover:shadow-md hover:shadow-cyan-500/5")
      )}
    >
      <div className="pt-0.5 relative">
        <Checkbox
          checked={completed}
          disabled={disabled}
          onCheckedChange={(checked) => onToggle(task.id, checked === true)}
        />
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 2.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 rounded-full bg-emerald-400/30 pointer-events-none"
              transition={{ duration: 0.5 }}
            />
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <motion.span
            className={cn(
              "font-medium transition-all duration-300",
              completed ? "text-slate-500 line-through" : "text-slate-100"
            )}
            animate={completed ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            {task.title}
          </motion.span>
          <Badge variant="secondary" className="gap-1">
            <Icon className="h-3 w-3" />
            {TYPE_LABELS[task.type]}
          </Badge>
          {isCustom && (
            <Badge variant="default" className="gap-1">
              <Sparkles className="h-3 w-3" />
              Своё
            </Badge>
          )}
        </div>
        {task.description && (
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            {task.description}
          </p>
        )}
        <div className="mt-2.5 flex gap-4 text-xs text-slate-500">
          <span className="font-mono text-cyan-500/80">+{task.xp_reward} XP</span>
          <span>~{task.estimated_hours}ч</span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <AnimatePresence>
          {completed && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400"
            >
              ✓
            </motion.div>
          )}
        </AnimatePresence>
        {isCustom && onDelete && (
          <button
            onClick={() => onDelete(task.id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-slate-500 hover:text-red-400"
            title="Удалить"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}