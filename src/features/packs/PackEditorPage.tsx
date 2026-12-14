import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiError, errorMessage } from "../../api/client";
import { Banner, Button, Field, Spinner } from "../../components/ui";
import { createPack, getPack, updatePack } from "./api";
import type { PackInput } from "./types";
import { emptyQuestion, hasErrors, validatePack, type FormErrors } from "./validation";

const blank = (): PackInput => ({ title: "", description: "", language: "en", visibility: "private", questions: [emptyQuestion()] });

export function PackEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<PackInput>(blank);
  const [loading, setLoading] = useState(!!id);
  const [errors, setErrors] = useState<FormErrors>({ questions: {} });
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getPack(id).then(
      (p) => {
        if (!p.isOwner) return setServerError("Only the owner can edit this pack.");
        setForm({
          title: p.title,
          description: p.description,
          language: p.language,
          visibility: p.visibility,
          questions: (p.questions ?? []).map((q) => ({ text: q.text, options: q.options, correctIndex: q.correctIndex ?? 0, timeLimitSeconds: q.timeLimitSeconds })),
        });
      },
      (e) => setServerError(errorMessage(e)),
    ).finally(() => setLoading(false));
  }, [id]);

  const setQuestion = (i: number, patch: Partial<PackInput["questions"][number]>) =>
    setForm((f) => ({ ...f, questions: f.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) }));
  const setOption = (i: number, k: number, value: string) =>
    setForm((f) => ({ ...f, questions: f.questions.map((q, j) => (j === i ? { ...q, options: q.options.map((o, m) => (m === k ? value : o)) } : q)) }));
  const move = (i: number, d: -1 | 1) =>
    setForm((f) => {
      const qs = [...f.questions];
      const j = i + d;
      if (j < 0 || j >= qs.length) return f;
      [qs[i], qs[j]] = [qs[j]!, qs[i]!];
      return { ...f, questions: qs };
    });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    const found = validatePack(form);
    setErrors(found);
    if (hasErrors(found)) return;
    setSaving(true);
    try {
      const saved = id ? await updatePack(id, form) : await createPack(form);
      navigate(`/packs/${saved.id}`);
    } catch (err) {
      setServerError(
        err instanceof ApiError && err.details?.length ? `${err.message}: ${err.details.map((d) => `${d.path} ${d.message}`).join("; ")}` : errorMessage(err),
      );
      setSaving(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      <h1>{id ? "Edit pack" : "New pack"}</h1>
      {serverError && <Banner kind="error">{serverError}</Banner>}
      {errors.general && <Banner kind="error">{errors.general}</Banner>}

      <section className="card stack">
        <Field label="Title" error={errors.title}>
          <input value={form.title} maxLength={80} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </Field>
        <Field label="Description" hint="Optional. Plain text only: formatting and links are removed.">
          <textarea rows={3} maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <div className="row">
          <Field label="Language">
            <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value as PackInput["language"] })}>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="sv">Svenska</option>
            </select>
          </Field>
          <Field label="Who can see it" hint="You can share a private pack with friends later.">
            <select value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value as PackInput["visibility"] })}>
              <option value="private">Only me and people I share it with</option>
              <option value="public">Everyone</option>
            </select>
          </Field>
        </div>
      </section>

      {form.questions.map((q, i) => {
        const err = errors.questions[i] ?? {};
        return (
          <section key={i} className="card stack" aria-label={`Question ${i + 1}`}>
            <div className="row between">
              <h2>Question {i + 1}</h2>
              <span className="actions">
                <Button type="button" variant="ghost" aria-label={`Move question ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                  ↑
                </Button>
                <Button type="button" variant="ghost" aria-label={`Move question ${i + 1} down`} disabled={i === form.questions.length - 1} onClick={() => move(i, 1)}>
                  ↓
                </Button>
                <Button type="button" variant="ghost" onClick={() => setForm({ ...form, questions: form.questions.filter((_, j) => j !== i) })}>
                  Remove
                </Button>
              </span>
            </div>
            <Field label="Question" error={err.text}>
              <input value={q.text} maxLength={300} onChange={(e) => setQuestion(i, { text: e.target.value })} />
            </Field>
            <fieldset className="stack">
              <legend className="field-label">Options (select the correct one)</legend>
              {q.options.map((o, k) => (
                <div key={k} className="row">
                  <input type="radio" name={`correct-${i}`} aria-label={`Option ${k + 1} is correct`} checked={q.correctIndex === k} onChange={() => setQuestion(i, { correctIndex: k })} />
                  <input aria-label={`Option ${k + 1} of question ${i + 1}`} value={o} maxLength={100} onChange={(e) => setOption(i, k, e.target.value)} />
                  {q.options.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Remove option ${k + 1}`}
                      onClick={() =>
                        setQuestion(i, {
                          options: q.options.filter((_, m) => m !== k),
                          correctIndex: q.correctIndex === k ? 0 : q.correctIndex > k ? q.correctIndex - 1 : q.correctIndex,
                        })
                      }
                    >
                      ✕
                    </Button>
                  )}
                </div>
              ))}
              {err.options && <span className="field-error" role="alert">{err.options}</span>}
              {err.correct && <span className="field-error" role="alert">{err.correct}</span>}
              {q.options.length < 4 && (
                <div>
                  <Button type="button" variant="secondary" onClick={() => setQuestion(i, { options: [...q.options, ""] })}>
                    Add option
                  </Button>
                </div>
              )}
            </fieldset>
            <Field label="Seconds to answer" error={err.time}>
              <input type="number" min={5} max={120} value={q.timeLimitSeconds} onChange={(e) => setQuestion(i, { timeLimitSeconds: Number(e.target.value) })} />
            </Field>
          </section>
        );
      })}

      <div className="row between">
        <Button type="button" variant="secondary" disabled={form.questions.length >= 50} onClick={() => setForm({ ...form, questions: [...form.questions, emptyQuestion()] })}>
          Add question
        </Button>
        <span className="actions">
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save pack"}
          </Button>
        </span>
      </div>
    </form>
  );
}
