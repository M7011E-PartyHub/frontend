import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { isMember } from "../../auth/roles";
import { errorMessage } from "../../api/client";
import { Badge, Banner, Button, Spinner } from "../../components/ui";
import { listPacks, type Scope } from "./api";
import type { PackList } from "./types";

const TABS: [Scope, string][] = [
  ["available", "All"],
  ["mine", "My packs"],
  ["shared", "Shared with me"],
  ["public", "Public"],
];
const PAGE = 12;

export function PacksPage() {
  const auth = useAuth();
  const [scope, setScope] = useState<Scope>("available");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState<PackList | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setData(null);
    listPacks(scope, search, offset, PAGE).then(
      (d) => active && (setData(d), setError(null)),
      (e) => active && (setError(errorMessage(e)), setData({ items: [], total: 0, limit: PAGE, offset })),
    );
    return () => {
      active = false;
    };
  }, [scope, search, offset]);

  return (
    <div className="stack">
      <div className="row between">
        <h1>Question packs</h1>
        {isMember(auth.roles) && (
          <Link to="/packs/new" className="btn btn-primary">
            New pack
          </Link>
        )}
      </div>

      <div className="tabs" role="tablist">
        {TABS.map(([value, label]) => (
          <button key={value} role="tab" aria-selected={scope === value} className={scope === value ? "tab active" : "tab"} onClick={() => (setScope(value), setOffset(0))}>
            {label}
          </button>
        ))}
      </div>

      <form
        className="row"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setOffset(0);
          setSearch(query);
        }}
      >
        <input aria-label="Search packs" placeholder="Search by title or description" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={80} />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {error && <Banner kind="error">{error}</Banner>}
      {!data ? (
        <Spinner />
      ) : data.items.length === 0 ? (
        <p className="muted">No packs here yet.</p>
      ) : (
        <ul className="grid">
          {data.items.map((p) => (
            <li key={p.id} className="card pack-card">
              <Link to={`/packs/${p.id}`} className="pack-title">
                {p.title}
              </Link>
              <p className="muted clamp">{p.description || "No description"}</p>
              <div className="row small">
                <Badge tone={p.visibility === "public" ? "good" : "neutral"}>{p.visibility}</Badge>
                {p.status === "hidden" && <Badge tone="bad">hidden</Badge>}
                {p.isOwner && <Badge>yours</Badge>}
                <span className="muted">{p.questionCount ?? 0} questions</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && data.total > PAGE && (
        <div className="row between">
          <Button variant="secondary" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE))}>
            Previous
          </Button>
          <span className="muted small">
            {offset + 1}–{Math.min(offset + PAGE, data.total)} of {data.total}
          </span>
          <Button variant="secondary" disabled={offset + PAGE >= data.total} onClick={() => setOffset(offset + PAGE)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
