"use client";

import { FadeIn } from "@/components/animations/fade-in";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, Map, Trophy, BookOpen } from "lucide-react";

const FEATURES = [
  {
    icon: Map,
    title: "Интерактивный Roadmap",
    description: "6-месячный план с чекбоксами, прогресс-барами и XP за каждое задание",
  },
  {
    icon: Bot,
    title: "Telegram-бот",
    description: "Ежедневные задания, тесты и синхронизация прогресса прямо в мессенджере",
  },
  {
    icon: Trophy,
    title: "Система уровней",
    description: "От Новичка до Продвинутого — отслеживай рост и получай достижения",
  },
  {
    icon: BookOpen,
    title: "Библиотека ресурсов",
    description: "Книги, курсы, инструменты и видео — всё для подготовки в одном месте",
  },
];

export function Features() {
  return (
    <section className="px-4 py-20">
      <div className="mx-auto max-w-6xl">
        <FadeIn>
          <h2 className="text-3xl font-bold text-center mb-4">Всё для подготовки</h2>
          <p className="text-slate-400 text-center mb-12 max-w-xl mx-auto">
            Сайт и бот работают вместе — отмечай задания где удобно
          </p>
        </FadeIn>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feature, i) => (
            <FadeIn key={feature.title} index={i}>
              <Card className="h-full hover:border-cyan-500/30 transition-colors duration-300 group">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg bg-cyan-500/10 flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors">
                    <feature.icon className="h-6 w-6 text-cyan-400" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}