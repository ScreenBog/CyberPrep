import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { ROADMAP_PHASES, ROADMAP_TASKS } from "@/data/roadmap";
import { formatPercent } from "@/lib/utils";
import type { ProgressStats } from "@/types";

export async function GET() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("cyberprep_user_id")?.value;

  if (!userId) {
    const demo: ProgressStats = {
      totalTasks: ROADMAP_TASKS.length,
      completedTasks: 0,
      percent: 0,
      xp: 0,
      level: "novice",
      streakDays: 0,
      completedTaskIds: [],
      phaseProgress: ROADMAP_PHASES.map((phase) => {
        const tasks = ROADMAP_TASKS.filter((t) => t.phase_id === phase.id);
        return {
          phaseId: phase.id,
          title: phase.title,
          completed: 0,
          total: tasks.length,
          percent: 0,
        };
      }),
    };
    return NextResponse.json(demo);
  }

  const supabase = createAdminClient();

  const [{ data: user }, { data: progress }] = await Promise.all([
    supabase.from("users").select("*").eq("id", userId).single(),
    supabase.from("user_task_progress").select("*").eq("user_id", userId).eq("completed", true),
  ]);

  const completedIds = new Set(progress?.map((p) => p.task_id) ?? []);
  const completedTasks = completedIds.size;

  const phaseProgress = ROADMAP_PHASES.map((phase) => {
    const tasks = ROADMAP_TASKS.filter((t) => t.phase_id === phase.id);
    const completed = tasks.filter((t) => completedIds.has(t.id)).length;
    return {
      phaseId: phase.id,
      title: phase.title,
      completed,
      total: tasks.length,
      percent: formatPercent(completed, tasks.length),
    };
  });

  const stats: ProgressStats = {
    totalTasks: ROADMAP_TASKS.length,
    completedTasks,
    percent: formatPercent(completedTasks, ROADMAP_TASKS.length),
    xp: user?.xp ?? 0,
    level: user?.level ?? "novice",
    streakDays: user?.streak_days ?? 0,
    phaseProgress,
    completedTaskIds: Array.from(completedIds),
  };

  return NextResponse.json(stats);
}