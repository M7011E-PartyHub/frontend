import { normalizeFriends } from "../src/features/friends/api";
import { normalizeProfile } from "../src/features/profile/api";

describe("normalizeProfile", () => {
  it("reads consents as an object", () => {
    expect(normalizeProfile({ displayName: "Ana", consents: { terms: true, statistics: false } })).toEqual({ displayName: "Ana", termsAccepted: true, statisticsAccepted: false });
  });
  it("reads consents as a list and snake_case names", () => {
    const p = normalizeProfile({ display_name: "Bo", consents: [{ purpose: "terms", granted: true }, { purpose: "statistics", granted: true }] });
    expect(p).toEqual({ displayName: "Bo", termsAccepted: true, statisticsAccepted: true });
  });
  it("is safe with nothing", () => {
    expect(normalizeProfile(null)).toEqual({ displayName: "", termsAccepted: false, statisticsAccepted: false });
  });
});

describe("normalizeFriends", () => {
  it("accepts a list or { items }", () => {
    const row = { userId: "u1", displayName: "Eli", status: "accepted" };
    expect(normalizeFriends([row])).toEqual([row]);
    expect(normalizeFriends({ items: [row] })).toEqual([row]);
  });
  it("maps pending to incoming and drops rows without id", () => {
    expect(normalizeFriends([{ id: "u2", status: "pending" }, { displayName: "no id" }])).toEqual([{ userId: "u2", displayName: "Player", status: "incoming" }]);
  });
  it("returns [] for garbage", () => expect(normalizeFriends("nope")).toEqual([]));
});
