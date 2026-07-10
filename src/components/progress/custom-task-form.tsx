"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { useAddCustomTask } from "@/hooks/use-progress";
import type { Task } from "@/types";

export function CustomTaskForm() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<Task["type"]>("practice");
  const addTask = useAddCustomTask();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addTask.mutate({
      title: title.trim(),
      description: description.trim(),
      type,
      xp_reward: 50,
      estimated_hours: 1,
      phase_id: "custom",
    });

    setTitle("");
    setDescription("");
    setOpen(false);
  };

  return (
    <div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(!open)}
        className="gap-2"
      >
        {open ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        {open ? "Отмена" : "Добавить задание"}
      </Button>

      <AnimatePresence>
        {open && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3"
          >
            <input
              type="text"
              placeholder="Название задания"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
            />
            <textarea
              placeholder="Описание (необязательно)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 resize-none"
            />
            <div className="flex gap-2 flex-wrap">
              {(["theory", "practice", "quiz", "project"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    type === t
                      ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                      : "bg-slate-800 text-slate-400 border border-slate-700"
                  }`}
                >
                  {t === "theory" && "Теория"}
                  {t === "practice" && "Практика"}
                  {t === "quiz" && "Тест"}
                  {t === "project" && "Проект"}
                </button>
              ))}
            </div>
            <Button type="submit" variant="cyber" size="sm" disabled={!title.trim()}>
              Создать
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}