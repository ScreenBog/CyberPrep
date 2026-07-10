import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { ROADMAP_TASKS } from "@/data/roadmap";
import { getLevelFromXp } from "@/lib/achievements";
import { computeXp, getAllTasks } from "@/lib/progress/compute";

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: taskId } = await params;
  const { completed } = await request.json();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, local: true });
  }

  const cookieStore = await cookies();
  const userId = cookieStore.get("cyberprep_user_id")?.value;

  if (!userId) {
    return NextResponse.json({ ok: true, local: true });
  }

  const task = ROADMAP_TASKS.find((t) => t.id === taskId);
  const xpReward = task?.xp_reward ?? 50;

  try {
    const supabase = createAdminClient();

    const { data: existing } = await supabase
      .from("user_task_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("task_id", taskId)
      .maybeSingle();

    if (completed) {
      if (existing?.completed) {
        return NextResponse.json({ ok: true, already: true });
      }

      await supabase.from("user_task_progress").upsert({
        user_id: userId,
        task_id: taskId,
        completed: true,
        completed_at: new Date().toISOString(),
        completed_via: "web",
      });

      const { data: allProgress } = await supabase
        .from("user_task_progress")
        .select("task_id")
        .eq("user_id", userId)
        .eq("completed", true);

      const completedIds = new Set(
        (allProgress ?? []).map((p) => p.task_id)
      );
      completedIds.add(taskId);

      const newXp = computeXp(completedIds, getAllTasks());
      const today = new Date().toISOString().slice(0, 10);

      const { data: user } = await supabase
        .from("users")
        .select("streak_days, last_active_date")
        .eq("id", userId)
        .single();

      let streakDays = user?.streak_days ?? 0;
      if (user?.last_active_date !== today) {
        if (user?.last_active_date) {
          const last = new Date(user.last_active_date);
          const now = new Date(today);
          const diff = Math.round(
            (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
          );
          streakDays = diff === 1 ? streakDays + 1 : 1;
        } else {
          streakDays = 1;
        }
      }

      await supabase
        .from("users")
        .update({
          xp: newXp,
          level: getLevelFromXp(newXp),
          streak_days: streakDays,
          last_active_date: today,
        })
        .eq("id", userId);
    } else if (existing) {
      await supabase
        .from("user_task_progress")
        .update({
          completed: false,
          completed_at: null,
          completed_via: null,
        })
        .eq("user_id", userId)
        .eq("task_id", taskId);

      const { data: allProgress } = await supabase
        .from("user_task_progress")
        .select("task_id")
        .eq("user_id", userId)
        .eq("completed", true);

      const completedIds = new Set(
        (allProgress ?? []).map((p) => p.task_id)
      );
      const newXp = computeXp(completedIds, getAllTasks());

      await supabase
        .from("users")
        .update({ xp: newXp, level: getLevelFromXp(newXp) })
        .eq("id", userId);
    }

    return NextResponse.json({ ok: true, xpReward });
  } catch {
    return NextResponse.json({ ok: true, local: true });
  }
}