import { emptyQuestion, hasErrors, validatePack } from "../src/features/packs/validation";
import type { PackInput } from "../src/features/packs/types";

const valid = (): PackInput => ({
  title: "Movie night",
  description: "",
  language: "en",
  visibility: "private",
  questions: [{ text: "Who directed Jaws?", options: ["Spielberg", "Lucas"], correctIndex: 0, timeLimitSeconds: 20 }],
});

describe("validatePack", () => {
  it("accepts a good pack", () => expect(hasErrors(validatePack(valid()))).toBe(false));

  it("checks the title length", () => {
    expect(validatePack({ ...valid(), title: "ab" }).title).toBeDefined();
    expect(validatePack({ ...valid(), title: "x".repeat(81) }).title).toBeDefined();
  });

  it("reports problems on the right question", () => {
    const pack = valid();
    pack.questions.push({ ...emptyQuestion(), text: "", options: ["a", "A"], correctIndex: 5, timeLimitSeconds: 3 });
    const e = validatePack(pack);
    expect(e.questions[0]).toBeUndefined();
    expect(e.questions[1]).toMatchObject({ text: expect.any(String), options: expect.stringMatching(/different/), correct: expect.any(String), time: expect.any(String) });
  });

  it("needs 2 to 4 filled options", () => {
    const pack = valid();
    pack.questions[0]!.options = ["only", ""];
    expect(validatePack(pack).questions[0]!.options).toBeDefined();
    pack.questions[0]!.options = ["a", "b", "c", "d", "e"];
    expect(validatePack(pack).questions[0]!.options).toBeDefined();
  });

  it("limits the pack to 50 questions", () => {
    const pack = valid();
    pack.questions = Array.from({ length: 51 }, () => pack.questions[0]!);
    expect(validatePack(pack).general).toBeDefined();
  });
});
