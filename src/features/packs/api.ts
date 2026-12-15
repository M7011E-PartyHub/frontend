import { api } from "../../api/client";
import type { Pack, PackInput, PackList } from "./types";

const BASE = "/api/content";

export type Scope = "available" | "mine" | "public" | "shared";

export const listPacks = (scope: Scope, q: string, offset: number, limit = 12) => {
  const params = new URLSearchParams({ scope, limit: String(limit), offset: String(offset) });
  if (q.trim()) params.set("q", q.trim());
  return api.get<PackList>(`${BASE}/packs?${params}`);
};
export const getPack = (id: string) => api.get<Pack>(`${BASE}/packs/${id}`);
export const createPack = (input: PackInput) => api.post<Pack>(`${BASE}/packs`, input);
export const updatePack = (id: string, input: PackInput) => api.put<Pack>(`${BASE}/packs/${id}`, input);
export const deletePack = (id: string) => api.delete(`${BASE}/packs/${id}`);
export const listShares = (id: string) => api.get<{ items: string[] }>(`${BASE}/packs/${id}/shares`);
export const sharePack = (id: string, userId: string) => api.post(`${BASE}/packs/${id}/shares`, { userId });
export const unsharePack = (id: string, userId: string) => api.delete(`${BASE}/packs/${id}/shares/${encodeURIComponent(userId)}`);
export const reportPack = (id: string, reason: string, details: string) =>
  api.post(`${BASE}/packs/${id}/report`, { reason, details });

export interface ReportItem {
  id: string;
  packId: string;
  packTitle: string;
  packStatus: "active" | "hidden";
  reason: string;
  details: string;
  createdAt: string;
}
export const listReports = () => api.get<{ items: ReportItem[]; total: number }>(`${BASE}/reports?status=open&limit=50`);
export const resolveReport = (id: string, action: "dismiss" | "hide" | "delete", note: string) =>
  api.post(`${BASE}/reports/${id}/resolve`, { action, note });
export const unhidePack = (id: string) => api.post(`${BASE}/packs/${id}/unhide`, {});
