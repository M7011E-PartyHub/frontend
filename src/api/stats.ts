import { api } from "./client";

export interface LeaderboardEntry {
  rank: number;
  displayName?: string;
  totalScore: number;
  gamesPlayed: number;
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
  matches: MatchHistoryEntry[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function fetchLeaderboard(page = 1, limit = 20): Promise<LeaderboardResponse> {
  return api.get<LeaderboardResponse>(`/api/stats/leaderboard?page=${page}&limit=${limit}`);
}

export function fetchMyHistory(page = 1, limit = 20): Promise<HistoryResponse> {
  return api.get<HistoryResponse>(`/api/stats/me/history?page=${page}&limit=${limit}`);
}