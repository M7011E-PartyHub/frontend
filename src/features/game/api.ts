import { api } from "../../api/client";
import type { RoomState } from "./types";

const BASE = "/api/rooms";

export const createRoom = (nickname: string, maxPlayers = 8) =>
  api.post<RoomState>(BASE, { gameType: "trivia", maxPlayers, nickname });

export const getRoom = (code: string) =>
  api.get<RoomState>(`${BASE}/${encodeURIComponent(code.trim().toUpperCase())}`);

export const joinRoom = (code: string, nickname: string) =>
  api.post<RoomState>(`${BASE}/${encodeURIComponent(code.trim().toUpperCase())}/join`, { nickname });

export const leaveRoom = (code: string) =>
  api.post<RoomState | { status: "closed"; code: string }>(
    `${BASE}/${encodeURIComponent(code.trim().toUpperCase())}/leave`,
    {},
  );