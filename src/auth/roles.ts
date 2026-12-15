export type Role = "guest" | "player" | "host" | "moderator" | "admin";

/** Reads realm_access.roles from an access token. The token is only decoded here; the services verify it. */
export function rolesFromToken(token: string | undefined): string[] {
  if (!token) return [];
  try {
    const part = token.split(".")[1];
    if (!part) return [];
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "="));
    const payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(json, (c) => c.charCodeAt(0)))) as {
      realm_access?: { roles?: unknown };
    };
    const roles = payload.realm_access?.roles;
    return Array.isArray(roles) ? roles.filter((r): r is string => typeof r === "string") : [];
  } catch {
    return [];
  }
}

export const isMember = (roles: string[]) => roles.some((r) => ["player", "host", "moderator", "admin"].includes(r));
export const isStaff = (roles: string[]) => roles.some((r) => r === "moderator" || r === "admin");
