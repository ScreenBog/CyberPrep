export type UserLevel = "novice" | "practitioner" | "advanced";

export interface User {
  id: string;
  telegram_id: number;
  username: string | null;
  first_name: string;
  last_name: string | null;
  photo_url: string | null;
  level: UserLevel;
  xp: number;
  streak_days: number;
  created_at: string;
  updated_at: string;
}

export interface RoadmapPhase {
  id: string;
  title: string;
  description: string;
  month: number;
  order_index: number;
}

export interface Task {
  id: string;
  phase_id: string;
  title: string;
  description: string;
  type: "theory" | "practice" | "quiz" | "project";
  xp_reward: number;
  order_index: number;
  estimated_hours: number;
}

export interface UserTaskProgress {
  id: string;
  user_id: string;
  task_id: string;
  completed: boolean;
  completed_at: string | null;
  completed_via: "web" | "bot" | null;
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  url: string;
  category: "books" | "courses" | "tools" | "articles" | "videos";
  difficulty: "beginner" | "intermediate" | "advanced";
  tags: string[];
}

export interface QuizQuestion {
  id: string;
  task_id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface ProgressStats {
  totalTasks: number;
  completedTasks: number;
  percent: number;
  xp: number;
  level: UserLevel;
  streakDays: number;
  completedTaskIds?: string[];
  phaseProgress: Array<{
    phaseId: string;
    title: string;
    completed: number;
    total: number;
    percent: number;
  }>;
}