import type { PackInput } from "./types";

export interface FormErrors {
  title?: string;
  questions: Record<number, { text?: string; options?: string; correct?: string; time?: string }>;
  general?: string;
}

/** Same rules as the Content service, so the user sees problems before sending. The server checks again. */
export function validatePack(input: PackInput): FormErrors {
  const errors: FormErrors = { questions: {} };
  if (input.title.trim().length < 3) errors.title = "Use at least 3 characters.";
  else if (input.title.trim().length > 80) errors.title = "Use at most 80 characters.";
  if (input.questions.length > 50) errors.general = "A pack can have at most 50 questions.";

  input.questions.forEach((q, i) => {
    const e: FormErrors["questions"][number] = {};
    if (q.text.trim().length < 1) e.text = "Write the question.";
    else if (q.text.trim().length > 300) e.text = "Use at most 300 characters.";
    const options = q.options.map((o) => o.trim());
    if (options.length < 2 || options.length > 4) e.options = "Use 2 to 4 options.";
    else if (options.some((o) => o === "" || o.length > 100)) e.options = "Every option needs 1 to 100 characters.";
    else if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) e.options = "Options must be different.";
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) e.correct = "Choose the correct answer.";
    if (q.timeLimitSeconds < 5 || q.timeLimitSeconds > 120) e.time = "Between 5 and 120 seconds.";
    if (Object.keys(e).length) errors.questions[i] = e;
  });
  return errors;
}

export const hasErrors = (e: FormErrors): boolean => !!e.title || !!e.general || Object.keys(e.questions).length > 0;

export const emptyQuestion = () => ({ text: "", options: ["", ""], correctIndex: 0, timeLimitSeconds: 20 });
