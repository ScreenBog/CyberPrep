import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Config:
    bot_token: str
    supabase_url: str
    supabase_key: str
    webapp_url: str

    @classmethod
    def from_env(cls) -> "Config":
        return cls(
            bot_token=os.environ["TELEGRAM_BOT_TOKEN"],
            supabase_url=os.environ["SUPABASE_URL"],
            supabase_key=os.environ["SUPABASE_SERVICE_ROLE_KEY"],
            webapp_url=os.environ.get("WEBAPP_URL", "https://cyberprep.vercel.app"),
        )


LEVEL_LABELS = {
    "novice": "🌱 Новичок",
    "practitioner": "⚡ Практик",
    "advanced": "🛡️ Продвинутый",
}

TYPE_EMOJI = {
    "theory": "📖",
    "practice": "💻",
    "quiz": "❓",
    "project": "🚀",
}