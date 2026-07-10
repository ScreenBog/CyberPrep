"use client";

import { motion } from "framer-motion";
import { getAchievementProgress } from "@/lib/progress/badges";
import type { ProgressStats } from "@/types";
import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

interface AchievementGridProps {
  stats: ProgressStats;
}

export function AchievementGrid({ stats }: AchievementGridProps) {
  const { unlocked, locked, total } = getAchievementProgress(stats);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Достижения</h2>
        <span className="text-sm font-mono text-cyan-400">
          {unlocked.length}/{total}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {unlocked.map((badge, i) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-center"
          >
            <motion.span
              className="text-3xl block mb-2"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            >
              {badge.emoji}
            </motion.span>
            <p className="text-sm font-medium text-slate-100">{badge.title}</p>
            <p className="text-xs text-slate-500 mt-1">{badge.description}</p>
          </motion.div>
        ))}

        {locked.slice(0, Math.max(0, 8 - unlocked.length)).map((badge) => (
          <div
            key={badge.id}
            className={cn(
              "rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-center opacity-50"
            )}
          >
            <span className="text-3xl block mb-2 grayscale">{badge.emoji}</span>
            <p className="text-sm font-medium text-slate-400 flex items-center justify-center gap-1">
              <Lock className="h-3 w-3" />
              {badge.title}
            </p>
            <p className="text-xs text-slate-600 mt-1">{badge.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}