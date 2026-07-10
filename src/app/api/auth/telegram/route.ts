import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  validateTelegramLoginWidget,
  validateTelegramWebAppData,
  type TelegramUser,
} from "@/lib/telegram/validate";
import { getLevelFromXp } from "@/lib/achievements";

export async function POST(request: NextRequest) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    return NextResponse.json({ error: "Bot token not configured" }, { status: 500 });
  }

  const body = await request.json();
  const supabase = createAdminClient();

  let telegramUser: TelegramUser | null = null;

  if (body.initData) {
    telegramUser = validateTelegramWebAppData(body.initData, botToken);
  } else if (body.id && body.hash) {
    const valid = validateTelegramLoginWidget(body as TelegramUser, botToken);
    if (valid) telegramUser = body as TelegramUser;
  }

  if (!telegramUser) {
    return NextResponse.json({ error: "Invalid Telegram auth" }, { status: 401 });
  }

  const { data: existing } = await supabase
    .from("users")
    .select("*")
    .eq("telegram_id", telegramUser.id)
    .single();

  let user = existing;

  if (!user) {
    const { data: created, error } = await supabase
      .from("users")
      .insert({
        telegram_id: telegramUser.id,
        username: telegramUser.username ?? null,
        first_name: telegramUser.first_name,
        last_name: telegramUser.last_name ?? null,
        photo_url: telegramUser.photo_url ?? null,
        level: "novice",
        xp: 0,
        streak_days: 0,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    user = created;
  } else {
    await supabase
      .from("users")
      .update({
        username: telegramUser.username ?? null,
        first_name: telegramUser.first_name,
        last_name: telegramUser.last_name ?? null,
        photo_url: telegramUser.photo_url ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);
  }

  const response = NextResponse.json({
    user: {
      ...user,
      level: getLevelFromXp(user.xp),
    },
  });

  response.cookies.set("cyberprep_user_id", user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });

  return response;
}