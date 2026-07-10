"use client";

import { motion } from "framer-motion";
import { FadeIn } from "@/components/animations/fade-in";
import { AnimatedProgress } from "@/components/animations/animated-progress";
import { LevelBadge } from "@/components/progress/level-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useProgress } from "@/hooks/use-progress";
import { Flame, Target, Trophy } from "lucide-react";

export default function ProgressPage() {
  const { data: progress, isLoading } = useProgress();

  if (isLoading || !progress) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="h-8 w-8 border-2 border-cyan-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <FadeIn>
        <h1 className="text-3xl font-bold">Мой прогресс</h1>
        <p className="mt-2 text-slate-400">Отслеживай свой путь к колледжу</p>
      </FadeIn>

      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <LevelBadge level={progress.level} xp={progress.xp} />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-cyan-400" />
              Общий прогресс
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnimatedProgress value={progress.percent} />
            <p className="mt-4 text-2xl font-bold font-mono text-cyan-400">
              {progress.completedTasks}/{progress.totalTasks}
            </p>
            <p className="text-sm text-slate-500">заданий выполнено</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6 flex items-center gap-3">
            <Flame className="h-8 w-8 text-amber-400" />
            <div>
              <p className="text-2xl font-bold font-mono">{progress.streakDays}</p>
              <p className="text-sm text-slate-500">дней подряд</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-3">
            <Trophy className="h-8 w-8 text-emerald-400" />
            <div>
              <p className="text-2xl font-bold font-mono">{progress.xp}</p>
              <p className="text-sm text-slate-500">всего XP</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 space-y-4">
        <h2 className="text-xl font-semibold">Прогресс по фазам</h2>
        {progress.phaseProgress.map((phase, i) => (
          <FadeIn key={phase.phaseId} index={i}>
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{phase.title}</span>
                  <span className="text-sm font-mono text-cyan-400">
                    {phase.completed}/{phase.total}
                  </span>
                </div>
                <AnimatedProgress value={phase.percent} showLabel={false} />
              </CardContent>
            </Card>
          </FadeIn>
        ))}
      </div>
    </div>
  );
}