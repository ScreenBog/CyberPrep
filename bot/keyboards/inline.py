from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup, WebAppInfo

from config import Config


def main_menu(config: Config) -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [
            InlineKeyboardButton(text="📋 Roadmap", callback_data="roadmap"),
            InlineKeyboardButton(text="📊 Прогресс", callback_data="progress"),
        ],
        [
            InlineKeyboardButton(text="⏭ Следующее задание", callback_data="next_task"),
            InlineKeyboardButton(text="❓ Тест", callback_data="quiz"),
        ],
        [
            InlineKeyboardButton(
                text="🌐 Открыть CyberPrep",
                web_app=WebAppInfo(url=config.webapp_url),
            ),
        ],
    ])


def task_actions(task_id: str) -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [
            InlineKeyboardButton(text="✅ Выполнено", callback_data=f"complete:{task_id}"),
            InlineKeyboardButton(text="⏭ Пропустить", callback_data="next_task"),
        ],
        [
            InlineKeyboardButton(text="📋 Roadmap", callback_data="roadmap"),
            InlineKeyboardButton(text="📊 Прогресс", callback_data="progress"),
        ],
    ])


def quiz_options(question_id: str, options: list[str]) -> InlineKeyboardMarkup:
    buttons = []
    labels = ["A", "B", "C", "D"]
    for i, option in enumerate(options[:4]):
        buttons.append([
            InlineKeyboardButton(
                text=f"{labels[i]}. {option[:40]}",
                callback_data=f"answer:{question_id}:{i}",
            )
        ])
    return InlineKeyboardMarkup(inline_keyboard=buttons)


def back_to_menu() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="🏠 Главное меню", callback_data="menu")],
    ])