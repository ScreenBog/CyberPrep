import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { title, description, type, xp_reward, estimated_hours } = body;

  if (!title?.trim()) {
    return NextResponse.json({ error: "Title required" }, { status: 400 });
  }

  const task = {
    title: title.trim(),
    description: description?.trim() ?? "",
    type: type ?? "practice",
    xp_reward: xp_reward ?? 50,
    estimated_hours: estimated_hours ?? 1,
  };

  const cookieStore = await cookies();
  const userId = cookieStore.get("cyberprep_user_id")?.value;

  if (!userId || !isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, local: true, task });
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("custom_tasks")
      .insert({ ...task, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ ok: true, task: data });
  } catch {
    return NextResponse.json({ ok: true, local: true, task });
  }
}