import { api } from "../../api/client";

/**
 * Contract used by this page (change ONLY this file if the User service differs):
 *   GET    /api/users/me/friends            -> { items: [{ userId, displayName, status }] }
 *   POST   /api/users/me/friends            { userId }          send a request
 *   POST   /api/users/me/friends/:id/accept
 *   DELETE /api/users/me/friends/:id        remove a friend or decline / cancel a request
 * status: "accepted" | "incoming" | "outgoing"
 */
export interface Friend {
  userId: string;
  displayName: string;
  status: "accepted" | "incoming" | "outgoing";
}

const BASE = "/api/users/me/friends";

export function normalizeFriends(raw: unknown): Friend[] {
  const list = Array.isArray(raw) ? raw : ((raw as { items?: unknown })?.items ?? []);
  if (!Array.isArray(list)) return [];
  return list.flatMap((r: Record<string, unknown>) => {
    const userId = String(r.userId ?? r.friendId ?? r.id ?? "");
    if (!userId) return [];
    const s = String(r.status ?? "accepted");
    const status = s === "incoming" || s === "outgoing" ? s : s === "pending" ? "incoming" : "accepted";
    return [{ userId, displayName: String(r.displayName ?? r.display_name ?? r.nickname ?? "Player"), status }];
  });
}

export const listFriends = async () => normalizeFriends(await api.get(BASE));
export const requestFriend = (userId: string) => api.post(BASE, { userId });
export const acceptFriend = (userId: string) => api.post(`${BASE}/${encodeURIComponent(userId)}/accept`);
export const removeFriend = (userId: string) => api.delete(`${BASE}/${encodeURIComponent(userId)}`);
