import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { ROADMAP_TASKS } from "@/data/roadmap";
import { getLevelFromXp } from "@/lib/achievements";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: taskId } = await params;
  const cookieStore = await cookies();
  const userId = cookieStore.get("cyberprep_user_id")?.value;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { completed } = await request.json();
  const task = ROADMAP_TASKS.find((t) => t.id === taskId);
  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const supabase = createAdminClient();

  const { data: existing } = await supabase
    .from("user_task_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("task_id", taskId)
    .single();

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

    const { data: user } = await supabase
      .from("users")
      .select("xp")
      .eq("id", userId)
      .single();

    const newXp = (user?.xp ?? 0) + task.xp_reward;
    await supabase
      .from("users")
      .update({ xp: newXp, level: getLevelFromXp(newXp) })
      .eq("id", userId);
  } else if (existing) {
    await supabase
      .from("user_task_progress")
      .update({ completed: false, completed_at: null, completed_via: null })
      .eq("user_id", userId)
      .eq("task_id", taskId);

    const { data: user } = await supabase
      .from("users")
      .select("xp")
      .eq("id", userId)
      .single();

    const newXp = Math.max(0, (user?.xp ?? 0) - task.xp_reward);
    await supabase
      .from("users")
      .update({ xp: newXp, level: getLevelFromXp(newXp) })
      .eq("id", userId);
  }

  return NextResponse.json({ ok: true });
}