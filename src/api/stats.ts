import { api } from "./client";

export interface LeaderboardEntry {
  rank: number;
  userId?: string;
  username?: string;
  player?: string;
  score: number;
  totalScore?: number;
  gamesPlayed?: number;
}

export interface LeaderboardResponse {
  items: LeaderboardEntry[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface MatchHistoryEntry {
  gameId: string;
  roomCode?: string;
  gameType?: string;
  score: number;
  rank: number;
  startedAt?: string;
  finishedAt: string;
}

export interface HistoryResponse {
  items: MatchHistoryEntry[];
}

export async function fetchLeaderboard(
  page = 1,
  limit = 20
): Promise<LeaderboardResponse> {
  const data = await api.get<Record<string, unknown>>(
    `/api/stats/leaderboard?page=${page}&limit=${limit}`
  );

  const rawItems = (data.items ?? data.data ?? data.leaderboard ?? []) as Record<string, unknown>[];
  const items: LeaderboardEntry[] = rawItems.map((entry, idx) => ({
    rank: Number(entry.rank ?? (page - 1) * limit + idx + 1),
    userId: entry.userId ? String(entry.userId) : undefined,
    username: entry.username ? String(entry.username) : undefined,
    player: entry.player ? String(entry.player) : undefined,
    score: Number(entry.score ?? entry.totalScore ?? 0),
    totalScore: entry.totalScore !== undefined ? Number(entry.totalScore) : undefined,
    gamesPlayed: entry.gamesPlayed !== undefined ? Number(entry.gamesPlayed) : undefined,
  }));

  const total = Number(data.total ?? items.length);
  const totalPages = Number(data.totalPages ?? Math.max(1, Math.ceil(total / limit)));

  return {
    items,
    page: Number(data.page ?? page),
    limit: Number(data.limit ?? limit),
    total,
    totalPages,
  };
}

export async function fetchMyHistory(): Promise<HistoryResponse> {
  const data = await api.get<unknown>("/api/stats/me/history");

  const items: MatchHistoryEntry[] = Array.isArray(data)
    ? (data as MatchHistoryEntry[])
    : (((data as Record<string, unknown>)?.matches ??
        (data as Record<string, unknown>)?.items ??
        (data as Record<string, unknown>)?.history ??
        (data as Record<string, unknown>)?.data ??
        []) as MatchHistoryEntry[]);

  return { items };
}