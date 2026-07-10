"use client";

import { motion } from "framer-motion";
import { LEVEL_THRESHOLDS } from "@/lib/achievements";
import type { UserLevel } from "@/types";
import { cn } from "@/lib/utils";

interface LevelBadgeProps {
  level: UserLevel;
  xp: number;
  className?: string;
}

export function LevelBadge({ level, xp, className }: LevelBadgeProps) {
  const { label, emoji, min } = LEVEL_THRESHOLDS[level];
  const nextLevel = level === "novice" ? 500 : level === "practitioner" ? 1500 : null;
  const progressToNext = nextLevel ? ((xp - min) / (nextLevel - min)) * 100 : 100;

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "rounded-xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm",
        className
      )}
    >
      <div className="flex items-center gap-4">
        <motion.span
          className="text-4xl"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        >
          {emoji}
        </motion.span>
        <div>
          <p className="text-sm text-slate-400">Ваш уровень</p>
          <p className="text-2xl font-bold text-slate-50">{label}</p>
          <p className="font-mono text-sm text-cyan-400">{xp} XP</p>
        </div>
      </div>
      {nextLevel && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>До следующего уровня</span>
            <span>{nextLevel - xp} XP</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, progressToNext)}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}