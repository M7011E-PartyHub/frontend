export interface Question {
  id?: string;
  position?: number;
  text: string;
  options: string[];
  correctIndex?: number;
  timeLimitSeconds: number;
}

export interface Pack {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  language: "en" | "es" | "sv";
  visibility: "private" | "public";
  status: "active" | "hidden";
  hiddenReason?: "auto" | "moderator" | null;
  isOwner: boolean;
  questionCount?: number;
  questions?: Question[];
}

export interface PackList {
  items: Pack[];
  total: number;
  limit: number;
  offset: number;
}

export interface PackInput {
  title: string;
  description: string;
  language: Pack["language"];
  visibility: Pack["visibility"];
  questions: { text: string; options: string[]; correctIndex: number; timeLimitSeconds: number }[];
}

export const REPORT_REASONS = [
  ["inappropriate", "Inappropriate or offensive"],
  ["spam", "Spam"],
  ["copyright", "Copyright"],
  ["incorrect", "Wrong answers"],
  ["other", "Something else"],
] as const;
