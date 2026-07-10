from aiogram import Router, F
from aiogram.filters import Command
from aiogram.types import Message, CallbackQuery

from config import Config, LEVEL_LABELS, TYPE_EMOJI
from keyboards.inline import main_menu, task_actions, back_to_menu
from services.supabase_client import SupabaseService

router = Router()


def _format_progress(user: dict, completed: int, total: int) -> str:
    pct = round(completed / total * 100) if total else 0
    level = LEVEL_LABELS.get(user["level"], user["level"])
    return (
        f"📊 <b>Твой прогресс</b>\n\n"
        f"👤 {user['first_name']}\n"
        f"🏅 Уровень: {level}\n"
        f"⭐ XP: {user['xp']}\n"
        f"🔥 Streak: {user.get('streak_days', 0)} дней\n"
        f"📈 Заданий: {completed}/{total} ({pct}%)\n\n"
        f"Отмечай задания здесь или на сайте — прогресс синхронизируется!"
    )


def _format_task(task: dict) -> str:
    emoji = TYPE_EMOJI.get(task["type"], "📝")
    return (
        f"{emoji} <b>{task['title']}</b>\n\n"
        f"{task['description']}\n\n"
        f"⭐ +{task['xp_reward']} XP · ~{task['estimated_hours']}ч"
    )


@router.message(Command("start"))
async def cmd_start(message: Message, db: SupabaseService, config: Config):
    user = db.get_or_create_user(
        telegram_id=message.from_user.id,
        first_name=message.from_user.first_name,
        username=message.from_user.username,
    )
    db.update_streak(user["id"])

    await message.answer(
        f"🛡️ Привет, <b>{message.from_user.first_name}</b>!\n\n"
        f"Я помогу тебе подготовиться к колледжу по кибербезопасности.\n"
        f"6 месяцев, 24 задания, тесты и достижения.\n\n"
        f"Команды:\n"
        f"/roadmap — план подготовки\n"
        f"/progress — твой прогресс\n"
        f"/next — следующее задание\n"
        f"/quiz — тест для самопроверки",
        reply_markup=main_menu(config),
        parse_mode="HTML",
    )


@router.message(Command("roadmap"))
async def cmd_roadmap(message: Message, db: SupabaseService, config: Config):
    user = db.get_or_create_user(message.from_user.id, message.from_user.first_name, message.from_user.username)
    tasks = db.get_all_tasks()
    progress = db.get_user_progress(user["id"])
    completed_ids = {p["task_id"] for p in progress}

    phases: dict[str, list] = {}
    for task in tasks:
        phases.setdefault(task["phase_id"], []).append(task)

    text = "📋 <b>Roadmap подготовки</b>\n\n"
    for phase_id, phase_tasks in phases.items():
        done = sum(1 for t in phase_tasks if t["id"] in completed_ids)
        text += f"<b>{phase_id}</b>: {done}/{len(phase_tasks)} ✅\n"

    text += "\nИспользуй /next для текущего задания"
    await message.answer(text, reply_markup=main_menu(config), parse_mode="HTML")


@router.message(Command("progress"))
async def cmd_progress(message: Message, db: SupabaseService, config: Config):
    user = db.get_or_create_user(message.from_user.id, message.from_user.first_name, message.from_user.username)
    tasks = db.get_all_tasks()
    progress = db.get_user_progress(user["id"])
    text = _format_progress(user, len(progress), len(tasks))
    await message.answer(text, reply_markup=main_menu(config), parse_mode="HTML")


@router.message(Command("next"))
async def cmd_next(message: Message, db: SupabaseService, config: Config):
    user = db.get_or_create_user(message.from_user.id, message.from_user.first_name, message.from_user.username)
    task = db.get_next_task(user["id"])

    if not task:
        await message.answer(
            "🎉 Все задания выполнены! Ты готов к поступлению!",
            reply_markup=main_menu(config),
        )
        return

    await message.answer(
        f"⏭ <b>Следующее задание:</b>\n\n{_format_task(task)}",
        reply_markup=task_actions(task["id"]),
        parse_mode="HTML",
    )


@router.message(Command("quiz"))
async def cmd_quiz(message: Message, db: SupabaseService, config: Config):
    user = db.get_or_create_user(message.from_user.id, message.from_user.first_name, message.from_user.username)
    task = db.get_next_task(user["id"])

    if not task or task["type"] != "quiz":
        quiz_tasks = [t for t in db.get_all_tasks() if t["type"] == "quiz"]
        task = quiz_tasks[0] if quiz_tasks else None

    if not task:
        await message.answer("Тесты пока недоступны.", reply_markup=back_to_menu())
        return

    questions = db.get_quiz_questions(task["id"])
    if not questions:
        await message.answer(
            f"❓ Тест «{task['title']}» скоро будет доступен.",
            reply_markup=back_to_menu(),
        )
        return

    from keyboards.inline import quiz_options
    q = questions[0]
    import json
    options = json.loads(q["options"]) if isinstance(q["options"], str) else q["options"]

    await message.answer(
        f"❓ <b>{q['question']}</b>",
        reply_markup=quiz_options(q["id"], options),
        parse_mode="HTML",
    )


@router.callback_query(F.data == "menu")
async def cb_menu(callback: CallbackQuery, config: Config):
    await callback.message.edit_text(
        "🏠 <b>Главное меню</b>\n\nВыбери действие:",
        reply_markup=main_menu(config),
        parse_mode="HTML",
    )
    await callback.answer()


@router.callback_query(F.data == "progress")
async def cb_progress(callback: CallbackQuery, db: SupabaseService, config: Config):
    user = db.get_or_create_user(callback.from_user.id, callback.from_user.first_name, callback.from_user.username)
    tasks = db.get_all_tasks()
    progress = db.get_user_progress(user["id"])
    await callback.message.edit_text(
        _format_progress(user, len(progress), len(tasks)),
        reply_markup=main_menu(config),
        parse_mode="HTML",
    )
    await callback.answer()


@router.callback_query(F.data == "next_task")
async def cb_next(callback: CallbackQuery, db: SupabaseService, config: Config):
    user = db.get_or_create_user(callback.from_user.id, callback.from_user.first_name, callback.from_user.username)
    task = db.get_next_task(user["id"])
    if not task:
        await callback.message.edit_text("🎉 Все задания выполнены!", reply_markup=main_menu(config))
        await callback.answer()
        return
    await callback.message.edit_text(
        f"⏭ <b>Следующее задание:</b>\n\n{_format_task(task)}",
        reply_markup=task_actions(task["id"]),
        parse_mode="HTML",
    )
    await callback.answer()


@router.callback_query(F.data.startswith("complete:"))
async def cb_complete(callback: CallbackQuery, db: SupabaseService, config: Config):
    task_id = callback.data.split(":")[1]
    user = db.get_or_create_user(callback.from_user.id, callback.from_user.first_name, callback.from_user.username)
    result = db.toggle_task(user["id"], task_id, completed=True, via="bot")

    await callback.message.edit_text(
        f"✅ <b>Задание выполнено!</b>\n\n"
        f"⭐ +{result['xp_gained']} XP (всего: {result['new_xp']})\n"
        f"🏅 Уровень: {LEVEL_LABELS.get(result['level'], result['level'])}",
        reply_markup=main_menu(config),
        parse_mode="HTML",
    )
    await callback.answer("Задание отмечено! 🎉")


@router.callback_query(F.data.startswith("answer:"))
async def cb_answer(callback: CallbackQuery, db: SupabaseService, config: Config):
    _, question_id, selected = callback.data.split(":")
    selected_index = int(selected)

    result = db.client.table("quiz_questions").select("*").eq("id", question_id).single().execute()
    if not result.data:
        await callback.answer("Вопрос не найден")
        return

    q = result.data
    is_correct = selected_index == q["correct_index"]

    user = db.get_or_create_user(callback.from_user.id, callback.from_user.first_name, callback.from_user.username)
    db.client.table("user_quiz_answers").insert({
        "user_id": user["id"],
        "question_id": question_id,
        "selected_index": selected_index,
        "is_correct": is_correct,
    }).execute()

    if is_correct:
        text = f"✅ <b>Верно!</b>\n\n{q.get('explanation', '')}"
    else:
        import json
        options = json.loads(q["options"]) if isinstance(q["options"], str) else q["options"]
        correct = options[q["correct_index"]]
        text = f"❌ <b>Неверно.</b>\n\nПравильный ответ: {correct}\n\n{q.get('explanation', '')}"

    await callback.message.edit_text(text, reply_markup=back_to_menu(), parse_mode="HTML")
    await callback.answer()