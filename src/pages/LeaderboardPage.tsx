import { useEffect, useState } from "react";
import { errorMessage } from "../api/client";
import { fetchLeaderboard, type LeaderboardEntry } from "../api/stats";
import { Banner, Button, Spinner } from "../components/ui";

const PAGE_LIMIT = 20;

export function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPage = async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLeaderboard(targetPage, PAGE_LIMIT);
      setEntries(data.items);
      setPage(data.page);
      setTotalPages(Math.max(1, data.totalPages));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPage(page);
  }, [page]);

  return (
    <section className="stack">
      <h1>Leaderboard</h1>

      {loading && <Spinner label="Loading leaderboard…" />}

      {!loading && error && (
        <Banner kind="error">
          <div className="actions">
            <span>{error}</span>
            <Button type="button" variant="secondary" onClick={() => void loadPage(page)}>
              Retry
            </Button>
          </div>
        </Banner>
      )}

      {!loading && !error && entries.length === 0 && (
        <p className="muted">No games played yet. Finish a match to appear on the leaderboard!</p>
      )}

      {!loading && !error && entries.length > 0 && (
        <div className="card stack">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, idx) => (
                <tr key={`${entry.rank}-${entry.displayName ?? idx}`}>
                  <td>#{entry.rank}</td>
                  <td>{entry.displayName ?? "Anonymous"}</td>
                  <td>{entry.totalScore}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="actions">
            <Button
              type="button"
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="muted small">
              Page {page} of {totalPages}
            </span>
            <Button
              type="button"
              variant="secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}