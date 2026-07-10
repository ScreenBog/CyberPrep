"use client";

import { FadeIn } from "@/components/animations/fade-in";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RESOURCES } from "@/data/resources";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: "all", label: "Все" },
  { id: "books", label: "Книги" },
  { id: "courses", label: "Курсы" },
  { id: "tools", label: "Инструменты" },
  { id: "articles", label: "Статьи" },
  { id: "videos", label: "Видео" },
] as const;

const DIFFICULTY_VARIANT = {
  beginner: "success" as const,
  intermediate: "warning" as const,
  advanced: "default" as const,
};

const DIFFICULTY_LABEL = {
  beginner: "Начальный",
  intermediate: "Средний",
  advanced: "Продвинутый",
};

export default function ResourcesPage() {
  const [category, setCategory] = useState<string>("all");

  const filtered =
    category === "all"
      ? RESOURCES
      : RESOURCES.filter((r) => r.category === category);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <FadeIn>
        <h1 className="text-3xl font-bold">Библиотека ресурсов</h1>
        <p className="mt-2 text-slate-400">
          Книги, курсы, инструменты и видео для подготовки
        </p>
      </FadeIn>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm transition-all duration-200",
              category === cat.id
                ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                : "bg-slate-800/50 text-slate-400 border border-slate-700 hover:border-slate-600"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid md:grid-cols-2 gap-4">
        {filtered.map((resource, i) => (
          <FadeIn key={resource.id} index={i}>
            <Card className="h-full hover:border-cyan-500/20 transition-colors group">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-snug">
                    {resource.title}
                  </CardTitle>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-500 hover:text-cyan-400 transition-colors shrink-0"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
                <CardDescription>{resource.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <Badge variant={DIFFICULTY_VARIANT[resource.difficulty]}>
                    {DIFFICULTY_LABEL[resource.difficulty]}
                  </Badge>
                  {resource.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        ))}
      </div>
    </div>
  );
}