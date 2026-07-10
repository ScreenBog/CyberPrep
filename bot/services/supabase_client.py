from datetime import date, datetime, timezone
from typing import Any

from supabase import create_client, Client

from config import Config


class SupabaseService:
    def __init__(self, config: Config):
        self.client: Client = create_client(config.supabase_url, config.supabase_key)

    def get_or_create_user(self, telegram_id: int, first_name: str, username: str | None = None) -> dict:
        result = self.client.table("users").select("*").eq("telegram_id", telegram_id).execute()
        if result.data:
            return result.data[0]

        insert = self.client.table("users").insert({
            "telegram_id": telegram_id,
            "first_name": first_name,
            "username": username,
            "level": "novice",
            "xp": 0,
            "streak_days": 0,
        }).execute()
        return insert.data[0]

    def get_user_progress(self, user_id: str) -> list[dict]:
        result = (
            self.client.table("user_task_progress")
            .select("task_id, completed, completed_at, completed_via")
            .eq("user_id", user_id)
            .eq("completed", True)
            .execute()
        )
        return result.data or []

    def get_all_tasks(self) -> list[dict]:
        result = (
            self.client.table("tasks")
            .select("*")
            .order("order_index")
            .execute()
        )
        return result.data or []

    def get_next_task(self, user_id: str) -> dict | None:
        completed_ids = {p["task_id"] for p in self.get_user_progress(user_id)}
        for task in self.get_all_tasks():
            if task["id"] not in completed_ids:
                return task
        return None

    def toggle_task(self, user_id: str, task_id: str, completed: bool, via: str = "bot") -> dict[str, Any]:
        task_result = self.client.table("tasks").select("xp_reward").eq("id", task_id).single().execute()
        xp_reward = task_result.data["xp_reward"] if task_result.data else 0

        if completed:
            self.client.table("user_task_progress").upsert({
                "user_id": user_id,
                "task_id": task_id,
                "completed": True,
                "completed_at": datetime.now(timezone.utc).isoformat(),
                "completed_via": via,
            }).execute()

            user = self.client.table("users").select("xp").eq("id", user_id).single().execute()
            new_xp = (user.data["xp"] if user.data else 0) + xp_reward
            level = self._level_from_xp(new_xp)
            self.client.table("users").update({"xp": new_xp, "level": level}).eq("id", user_id).execute()
            return {"xp_gained": xp_reward, "new_xp": new_xp, "level": level}

        self.client.table("user_task_progress").update({
            "completed": False,
            "completed_at": None,
            "completed_via": None,
        }).eq("user_id", user_id).eq("task_id", task_id).execute()

        user = self.client.table("users").select("xp").eq("id", user_id).single().execute()
        new_xp = max(0, (user.data["xp"] if user.data else 0) - xp_reward)
        level = self._level_from_xp(new_xp)
        self.client.table("users").update({"xp": new_xp, "level": level}).eq("id", user_id).execute()
        return {"xp_gained": -xp_reward, "new_xp": new_xp, "level": level}

    def update_streak(self, user_id: str) -> int:
        user = self.client.table("users").select("streak_days, last_active_date").eq("id", user_id).single().execute()
        if not user.data:
            return 0

        today = date.today()
        last = user.data.get("last_active_date")
        streak = user.data.get("streak_days", 0)

        if last == str(today):
            return streak

        if last and (today - date.fromisoformat(last)).days == 1:
            streak += 1
        else:
            streak = 1

        self.client.table("users").update({
            "streak_days": streak,
            "last_active_date": str(today),
        }).eq("id", user_id).execute()
        return streak

    def get_quiz_questions(self, task_id: str) -> list[dict]:
        result = (
            self.client.table("quiz_questions")
            .select("*")
            .eq("task_id", task_id)
            .execute()
        )
        return result.data or []

    @staticmethod
    def _level_from_xp(xp: int) -> str:
        if xp >= 1500:
            return "advanced"
        if xp >= 500:
            return "practitioner"
        return "novice"