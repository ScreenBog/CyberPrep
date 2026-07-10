import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { ROADMAP_PHASES, ROADMAP_TASKS } from "@/data/roadmap";
import { computeProgress } from "@/lib/progress/compute";
import { formatPercent } from "@/lib/utils";

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export async function GET() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("cyberprep_user_id")?.value;

  if (!userId || !isSupabaseConfigured()) {
    const stats = computeProgress([], [], 0);
    return NextResponse.json(stats);
  }

  try {
    const supabase = createAdminClient();

    const [{ data: user }, { data: progress }, { data: customTasks }] =
      await Promise.all([
        supabase.from("users").select("*").eq("id", userId).single(),
        supabase
          .from("user_task_progress")
          .select("task_id")
          .eq("user_id", userId)
          .eq("completed", true),
        supabase
          .from("custom_tasks")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: true }),
      ]);

    const completedIds = progress?.map((p) => p.task_id) ?? [];
    const custom = (customTasks ?? []).map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      type: t.type,
      xp_reward: t.xp_reward,
      estimated_hours: t.estimated_hours,
      phase_id: "custom",
      created_at: t.created_at,
    }));

    const stats = computeProgress(
      completedIds,
      custom,
      user?.streak_days ?? 0
    );

    return NextResponse.json({
      ...stats,
      customTasks: custom,
      xp: user?.xp ?? stats.xp,
      level: user?.level ?? stats.level,
      streakDays: user?.streak_days ?? stats.streakDays,
    });
  } catch {
    return NextResponse.json(computeProgress([], [], 0));
  }
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("cyberprep_user_id")?.value;

  if (!userId || !isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, synced: false });
  }

  const body = await request.json();
  const { completedTaskIds, streakDays } = body as {
    completedTaskIds: string[];
    streakDays?: number;
  };

  try {
    const supabase = createAdminClient();

    for (const taskId of completedTaskIds) {
      const task = ROADMAP_TASKS.find((t) => t.id === taskId);
      if (!task) continue;

      await supabase.from("user_task_progress").upsert({
        user_id: userId,
        task_id: taskId,
        completed: true,
        completed_at: new Date().toISOString(),
        completed_via: "web",
      });
    }

    if (streakDays !== undefined) {
      await supabase
        .from("users")
        .update({
          streak_days: streakDays,
          last_active_date: new Date().toISOString().slice(0, 10),
        })
        .eq("id", userId);
    }

    return NextResponse.json({ ok: true, synced: true });
  } catch {
    return NextResponse.json({ ok: false, synced: false }, { status: 500 });
  }
}