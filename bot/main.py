import asyncio
import logging
from typing import Any, Awaitable, Callable

from aiogram import BaseMiddleware, Bot, Dispatcher
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode

from config import Config
from handlers.commands import router
from services.supabase_client import SupabaseService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class InjectMiddleware(BaseMiddleware):
    def __init__(self, db: SupabaseService, config: Config):
        self.db = db
        self.config = config

    async def __call__(
        self,
        handler: Callable[[Any, dict[str, Any]], Awaitable[Any]],
        event: Any,
        data: dict[str, Any],
    ) -> Any:
        data["db"] = self.db
        data["config"] = self.config
        return await handler(event, data)


async def main():
    config = Config.from_env()
    db = SupabaseService(config)

    bot = Bot(
        token=config.bot_token,
        default=DefaultBotProperties(parse_mode=ParseMode.HTML),
    )
    dp = Dispatcher()
    dp.update.middleware(InjectMiddleware(db, config))
    dp.include_router(router)

    logger.info("CyberPrep bot starting...")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())