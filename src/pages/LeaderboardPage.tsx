import { useEffect, useState } from "react";
import { fetchLeaderboard, type LeaderboardEntry } from "../api/stats";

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
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load leaderboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPage(page);
  }, [page]);

  return (
    <section>
      <h1>Leaderboard</h1>

      {loading && <p>Loading leaderboard...</p>}

      {!loading && error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void loadPage(page)}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && entries.length === 0 && (
        <p>No games played yet. Finish a match to appear on the leaderboard!</p>
      )}

      {!loading && !error && entries.length > 0 && (
        <>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, idx) => (
                <tr key={entry.userId ?? `${entry.rank}-${idx}`}>
                  <td>#{entry.rank ?? (page - 1) * PAGE_LIMIT + idx + 1}</td>
                  <td>{entry.username ?? entry.player ?? entry.userId ?? "Anonymous"}</td>
                  <td>{entry.score}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginTop: "1rem" }}>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}