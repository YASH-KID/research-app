// Shared shapes for the data stored in localStorage ("research-app-topics")
// and returned by the local server. Documentation-grade types for contributors.

export type Status = "unread" | "reviewed" | "important";
export type DepthTier = "very_short" | "short" | "medium" | "very_indepth";
export type Tier = "free" | "paid";

export interface Source {
  id: string;
  title: string;
  url: string;
  status: Status;
  dismissed?: boolean;
  [meta: string]: unknown;
}

export interface SummaryVersion {
  text: string;
  generatedAt: number;
  words: number;
}

export interface QuizQuestion {
  question: string;
  answer: string;
}

export interface Quiz {
  questions: QuizQuestion[];
  generatedAt: number;
}

export interface Topic {
  id: string;
  name: string;
  createdAt: number;
  purpose: string;
  seedReferences: string[];
  depthTier: DepthTier;
  tags: string[];
  sources: Source[];
  summaries: SummaryVersion[];
  quiz: Quiz | null;
}

export interface Job<T = unknown> {
  id: string;
  type: string;
  topicId: string;
  status: "running" | "done" | "error";
  progress: { stage: string; found: number; total: number };
  result: T | null;
  error: string | null;
  createdAt: number;
}

export interface Usage {
  date: string;
  count: number;
  limit: number;
  model: string;
}
