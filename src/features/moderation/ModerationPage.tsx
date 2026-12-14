import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { errorMessage } from "../../api/client";
import { Badge, Banner, Button, Field, Spinner } from "../../components/ui";
import { listReports, resolveReport, unhidePack, type ReportItem } from "../packs/api";

export function ModerationPage() {
  const [items, setItems] = useState<ReportItem[] | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setItems((await listReports()).items);
    } catch (e) {
      setError(errorMessage(e));
      setItems([]);
    }
  }, []);
  useEffect(() => void load(), [load]);

  async function act(fn: () => Promise<unknown>) {
    setError(null);
    try {
      await fn();
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  if (!items) return <Spinner />;
  return (
    <div className="stack">
      <h1>Open reports</h1>
      {error && <Banner kind="error">{error}</Banner>}
      {items.length === 0 && <p className="muted">Nothing to review. 🎉</p>}
      {items.map((r) => (
        <section key={r.id} className="card stack">
          <div className="row between">
            <Link to={`/packs/${r.packId}`}>
              <strong>{r.packTitle}</strong>
            </Link>
            <span className="row small">
              <Badge tone="warn">{r.reason}</Badge>
              {r.packStatus === "hidden" && <Badge tone="bad">hidden</Badge>}
            </span>
          </div>
          {r.details && <p className="prewrap">{r.details}</p>}
          <Field label="Note for the log (optional)">
            <input value={notes[r.id] ?? ""} maxLength={500} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} />
          </Field>
          <div className="actions">
            <Button variant="secondary" onClick={() => void act(() => resolveReport(r.id, "dismiss", notes[r.id] ?? ""))}>
              Dismiss
            </Button>
            <Button variant="secondary" onClick={() => void act(() => resolveReport(r.id, "hide", notes[r.id] ?? ""))}>
              Hide pack
            </Button>
            <Button
              variant="danger"
              onClick={() => window.confirm("Delete this pack for good?") && void act(() => resolveReport(r.id, "delete", notes[r.id] ?? ""))}
            >
              Delete pack
            </Button>
            {r.packStatus === "hidden" && (
              <Button variant="ghost" onClick={() => void act(() => unhidePack(r.packId))}>
                Show again
              </Button>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
