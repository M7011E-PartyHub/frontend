import { userManager } from "../auth/oidcConfig";

// Empty by default so `/api/*` requests use relative same-origin paths via Traefik Ingress
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

/**
 * Shared fetch wrapper for calling PartyHub backend microservices.
 * - Automatically attaches `Authorization: Bearer <access_token>` to `/api/*` requests.
 * - Clears the local OIDC session if a backend responds with `401 Unauthorized`.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  // Only attach the Keycloak JWT to internal API routes
  if (path.startsWith("/api/")) {
    const user = await userManager.getUser();
    if (user?.access_token) {
      headers.set("Authorization", `Bearer ${user.access_token}`);
    }
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });

  // Clear stale/revoked tokens so the UI prompts the user to sign in again
  if (res.status === 401) {
    await userManager.removeUser();
    throw new Error("Unauthorized (401): Please sign in again.");
  }

  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }

  return res.json() as Promise<T>;
}