import { isMember, isStaff, rolesFromToken } from "../src/auth/roles";

const jwt = (payload: object) => {
  const b64 = (o: object) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${b64({ alg: "RS256" })}.${b64(payload)}.signature`;
};

describe("rolesFromToken", () => {
  it("reads the realm roles", () => {
    expect(rolesFromToken(jwt({ realm_access: { roles: ["player", "moderator"] } }))).toEqual(["player", "moderator"]);
  });
  it("handles accents in other claims", () => {
    expect(rolesFromToken(jwt({ name: "Zoë Åström", realm_access: { roles: ["host"] } }))).toEqual(["host"]);
  });
  it.each([undefined, "", "abc", "a.b.c", jwt({}), jwt({ realm_access: { roles: "admin" } })])("returns [] for %s", (t) => {
    expect(rolesFromToken(t as string | undefined)).toEqual([]);
  });
  it("ignores non-string roles", () => {
    expect(rolesFromToken(jwt({ realm_access: { roles: ["player", 3, null] } }))).toEqual(["player"]);
  });
});

describe("role helpers", () => {
  it("treats guests as non-members", () => {
    expect(isMember(["guest"])).toBe(false);
    expect(isMember(["player"])).toBe(true);
  });
  it("finds staff", () => {
    expect(isStaff(["player"])).toBe(false);
    expect(isStaff(["player", "moderator"])).toBe(true);
    expect(isStaff(["admin"])).toBe(true);
  });
});
