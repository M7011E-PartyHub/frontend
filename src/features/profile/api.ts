import { api } from "../../api/client";
import { config } from "../../config";

export interface Profile {
  displayName: string;
  termsAccepted: boolean;
  statisticsAccepted: boolean;
}

const USERS = "/api/users";

const asBool = (v: unknown): boolean => v === true;

/**
 * The User service answer is read tolerantly (field names displayName/display_name, consents as
 * an object or as a list), so a small change in the backend does not break the page.
 */
export function normalizeProfile(raw: unknown): Profile {
  const r = (raw ?? {}) as Record<string, unknown>;
  const name = r.displayName ?? r.display_name ?? r.nickname ?? r.username ?? "";
  const consents = (r.consents ?? r.consent ?? {}) as unknown;
  let terms = false;
  let statistics = false;
  if (Array.isArray(consents)) {
    for (const c of consents as Record<string, unknown>[]) {
      const purpose = String(c.purpose ?? c.type ?? c.name ?? "");
      const granted = asBool(c.granted ?? c.accepted ?? c.value);
      if (purpose === "terms") terms = granted;
      if (purpose === "statistics") statistics = granted;
    }
  } else {
    const c = consents as Record<string, unknown>;
    terms = asBool(c.terms);
    statistics = asBool(c.statistics);
  }
  return { displayName: typeof name === "string" ? name : "", termsAccepted: terms, statisticsAccepted: statistics };
}

export const getProfile = async () => normalizeProfile(await api.get(`${USERS}/me`));

export const saveDisplayName = (displayName: string) => api.put(`${USERS}/me`, { displayName });

export const saveConsents = (terms: boolean, statistics: boolean) =>
  api.put(`${USERS}/me/consents`, { policyVersion: config.policyVersion, terms, statistics });

export const downloadMyData = () => api.download(`${USERS}/me/export`, "partyhub-my-data.json");

export const deleteAccount = () => api.delete(`${USERS}/me`);
