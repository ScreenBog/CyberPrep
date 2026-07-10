# CyberPrep

Образовательная платформа для подготовки к колледжу по кибербезопасности. Сайт + Telegram-бот с синхронизацией прогресса.

## Возможности

### Roadmap
- 6-месячный план из 24 заданий (теория, практика, тесты, проекты)
- Интерактивные чекбоксы с анимацией при отметке
- Фильтры: Все / Теория / Практика / Тесты / Проекты
- Прогресс-бары по фазам и общий процент
- Добавление своих заданий

### Прогресс
- Личный кабинет с XP, уровнем и streak (дни подряд)
- Отметка заданий прямо на странице прогресса
- Система достижений (9 бейджей)
- Статистика по фазам

### Синхронизация
- **localStorage** — прогресс сохраняется локально (работает без Supabase)
- **Supabase** — синхронизация при авторизации через Telegram
- Автоматический подсчёт XP и уровня при каждой отметке

### Telegram-бот
- Команды: `/start`, `/roadmap`, `/progress`, `/next`, `/quiz`
- Inline-кнопки и WebApp

## Стек

- **Frontend:** Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, React Query
- **Backend:** Next.js API Routes, Supabase (PostgreSQL)
- **Bot:** Python, aiogram 3

## Быстрый старт

```bash
# Установка
npm install

# Запуск (работает без Supabase — прогресс в localStorage)
npm run dev
```

Открой [http://localhost:3000](http://localhost:3000)

### С Supabase (опционально)

1. Создай проект на [supabase.com](https://supabase.com)
2. Выполни `supabase/schema.sql` и `supabase/seed.sql` в SQL Editor
3. Скопируй `.env.example` → `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
TELEGRAM_BOT_TOKEN=your-bot-token
```

### Telegram-бот

```bash
cd bot
pip install -r requirements.txt
python main.py
```

## Структура

```
src/
├── app/           # Страницы и API
├── components/    # UI-компоненты
├── hooks/         # use-progress (toggle, custom tasks)
├── lib/progress/  # compute, storage, badges
└── data/          # roadmap, resources

bot/               # Telegram-бот
supabase/          # schema.sql, seed.sql
```

## Уровни и достижения

| Уровень | XP |
|---------|-----|
| 🌱 Новичок | 0+ |
| ⚡ Практик | 500+ |
| 🛡️ Продвинутый | 1500+ |

Достижения разблокируются автоматически: первое задание, streak 3/7 дней, 50% прогресса, завершение фаз и др.

## Лицензия

MIT