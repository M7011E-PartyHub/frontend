import { useEffect, useState } from "react";
import { errorMessage } from "../api/client";
import { fetchMyHistory, type MatchHistoryEntry } from "../api/stats";
import { Banner, Button, Spinner } from "../components/ui";

const PAGE_LIMIT = 20;

export function HistoryPage() {
  const [matches, setMatches] = useState<MatchHistoryEntry[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPage = async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyHistory(targetPage, PAGE_LIMIT);
      setMatches(data.matches);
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
      <h1>My Match History</h1>

      {loading && <Spinner label="Loading your match history…" />}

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

      {!loading && !error && matches.length === 0 && (
        <p className="muted">No games played yet. Join a room to record your first match!</p>
      )}

      {!loading && !error && matches.length > 0 && (
        <div className="card stack">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Game</th>
                <th>Rank</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((match) => (
                <tr key={`${match.gameId}-${match.finishedAt}`}>
                  <td>{new Date(match.finishedAt).toLocaleString()}</td>
                  <td>{match.gameType ?? match.roomCode ?? match.gameId}</td>
                  <td>#{match.rank}</td>
                  <td>{match.score}</td>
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