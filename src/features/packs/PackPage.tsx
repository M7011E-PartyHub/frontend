import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { isMember } from "../../auth/roles";
import { errorMessage } from "../../api/client";
import { Badge, Banner, Button, Field, Spinner } from "../../components/ui";
import { listFriends, type Friend } from "../friends/api";
import { deletePack, getPack, listShares, reportPack, sharePack, unsharePack } from "./api";
import { REPORT_REASONS, type Pack } from "./types";

export function PackPage() {
  const { id = "" } = useParams();
  const auth = useAuth();
  const navigate = useNavigate();
  const [pack, setPack] = useState<Pack | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    getPack(id).then(setPack, (e) => setError(errorMessage(e)));
  }, [id]);

  if (error && !pack) return <Banner kind="error">{error}</Banner>;
  if (!pack) return <Spinner />;

  const member = isMember(auth.roles);

  async function onDelete() {
    if (!window.confirm("Delete this pack and all its questions?")) return;
    try {
      await deletePack(id);
      navigate("/packs");
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <div className="stack">
      <p>
        <Link to="/packs">← All packs</Link>
      </p>
      <div className="row between">
        <h1>{pack.title}</h1>
        {pack.isOwner && (
          <span className="actions">
            <Link to={`/packs/${pack.id}/edit`} className="btn btn-secondary">
              Edit
            </Link>
            <Button variant="danger" onClick={() => void onDelete()}>
              Delete
            </Button>
          </span>
        )}
      </div>
      <div className="row small">
        <Badge tone={pack.visibility === "public" ? "good" : "neutral"}>{pack.visibility}</Badge>
        <Badge>{pack.language}</Badge>
        {pack.status === "hidden" && <Badge tone="bad">hidden</Badge>}
      </div>
      {pack.status === "hidden" && (
        <Banner kind="error">
          This pack is hidden because it was reported{pack.hiddenReason === "moderator" ? " and a moderator decided to hide it" : ""}. Only you and the moderators can see it.
        </Banner>
      )}
      {error && <Banner kind="error">{error}</Banner>}
      {info && <Banner kind="success">{info}</Banner>}
      {pack.description && <p className="prewrap">{pack.description}</p>}

      <section className="card stack">
        <h2>{pack.questions?.length ?? 0} questions</h2>
        <ol className="questions">
          {(pack.questions ?? []).map((q) => (
            <li key={q.id ?? q.position}>
              <strong>{q.text}</strong> <span className="muted small">({q.timeLimitSeconds}s)</span>
              <ul>
                {q.options.map((o, k) => (
                  <li key={k} className={q.correctIndex === k ? "correct" : undefined}>
                    {o}
                    {q.correctIndex === k && <span className="sr-only"> (correct)</span>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      {pack.isOwner && <SharePanel packId={pack.id} />}
      {member && !pack.isOwner && <ReportPanel packId={pack.id} onDone={() => setInfo("Thank you. A moderator will look at it.")} />}
    </div>
  );
}

function SharePanel({ packId }: { packId: string }) {
  const [shares, setShares] = useState<string[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [manual, setManual] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setShares((await listShares(packId)).items);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [packId]);
  useEffect(() => {
    void load();
    listFriends().then((f) => setFriends(f.filter((x) => x.status === "accepted")), () => undefined);
  }, [load]);

  const nameOf = (userId: string) => friends.find((f) => f.userId === userId)?.displayName ?? userId;
  const act = async (fn: () => Promise<unknown>) => {
    setError(null);
    try {
      await fn();
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <section className="card stack">
      <h2>Share with friends</h2>
      {error && <Banner kind="error">{error}</Banner>}
      <ul className="list">
        {friends
          .filter((f) => !shares.includes(f.userId))
          .map((f) => (
            <li key={f.userId} className="list-item">
              <span>{f.displayName}</span>
              <Button variant="secondary" onClick={() => void act(() => sharePack(packId, f.userId))}>
                Share
              </Button>
            </li>
          ))}
      </ul>
      <form
        className="row"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (manual.trim()) void act(() => sharePack(packId, manual.trim())).then(() => setManual(""));
        }}
      >
        <Field label="Or use a player id">
          <input value={manual} onChange={(e) => setManual(e.target.value)} />
        </Field>
        <Button type="submit" variant="secondary">
          Share
        </Button>
      </form>
      <h3>Shared with</h3>
      {shares.length === 0 ? (
        <p className="muted">Nobody yet.</p>
      ) : (
        <ul className="list">
          {shares.map((s) => (
            <li key={s} className="list-item">
              <span>{nameOf(s)}</span>
              <Button variant="ghost" onClick={() => void act(() => unsharePack(packId, s))}>
                Stop sharing
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReportPanel({ packId, onDone }: { packId: string; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("inappropriate");
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await reportPack(packId, reason, details);
      setSent(true);
      setOpen(false);
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (sent) return null;
  if (!open)
    return (
      <div>
        <Button variant="ghost" onClick={() => setOpen(true)}>
          Report this pack
        </Button>
      </div>
    );
  return (
    <form className="card stack" onSubmit={submit}>
      <h2>Report this pack</h2>
      {error && <Banner kind="error">{error}</Banner>}
      <Field label="What is wrong?">
        <select value={reason} onChange={(e) => setReason(e.target.value)}>
          {REPORT_REASONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Details (optional)">
        <textarea rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} />
      </Field>
      <div className="actions">
        <Button type="submit">Send report</Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
