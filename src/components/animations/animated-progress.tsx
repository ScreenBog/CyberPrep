"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

interface AnimatedProgressProps {
  value: number;
  className?: string;
  showLabel?: boolean;
}

export function AnimatedProgress({ value, className, showLabel = true }: AnimatedProgressProps) {
  const spring = useSpring(0, { stiffness: 60, damping: 20 });
  const width = useTransform(spring, (v) => `${v}%`);

  useEffect(() => {
    spring.set(Math.min(100, Math.max(0, value)));
  }, [value, spring]);

  return (
    <div className={cn("space-y-2", className)}>
      {showLabel && (
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Прогресс</span>
          <motion.span className="font-mono text-cyan-400" key={value}>
            {Math.round(value)}%
          </motion.span>
        </div>
      )}
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan-500 via-cyan-400 to-emerald-500"
          style={{ width }}
        />
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan-500/50 to-emerald-500/50 blur-sm"
          style={{ width }}
        />
      </div>
    </div>
  );
}