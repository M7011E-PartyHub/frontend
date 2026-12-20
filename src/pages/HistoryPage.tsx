import { useEffect, useState } from "react";
import { fetchMyHistory, type MatchHistoryEntry } from "../api/stats";

export function HistoryPage() {
  const [matches, setMatches] = useState<MatchHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyHistory();
      setMatches(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load match history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  return (
    <section>
      <h1>My Match History</h1>

      {loading && <p>Loading your match history...</p>}

      {!loading && error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void loadHistory()}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && matches.length === 0 && (
        <p>No games played yet. Join a room to record your first match!</p>
      )}

      {!loading && !error && matches.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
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
      )}
    </section>
  );
}