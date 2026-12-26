import { ApiClient, ApiError, errorMessage } from "../src/api/client";

const reply = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("ApiClient", () => {
  it("sends the token and a JSON body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(reply(200, { ok: true }));
    const client = new ApiClient(fetchMock);
    client.configure(() => "tok123", () => undefined);
    await client.post("/api/x", { a: 1 });
    const [path, init] = fetchMock.mock.calls[0]!;
    expect(path).toBe("/api/x");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer tok123");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(init.body).toBe('{"a":1}');
  });

  it("sends no Authorization header without a token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(reply(200, {}));
    await new ApiClient(fetchMock).get("/api/x");
    expect(fetchMock.mock.calls[0]![1].headers.Authorization).toBeUndefined();
  });

  it("returns undefined for 204", async () => {
    const client = new ApiClient(vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
    expect(await client.delete("/api/x")).toBeUndefined();
  });

  it("turns the service error shape into ApiError", async () => {
    const client = new ApiClient(vi.fn().mockResolvedValue(reply(400, { error: { code: "validation_error", message: "Bad", details: [{ path: "title", message: "short" }] } })));
    const err = await client.post("/api/x").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 400, code: "validation_error", message: "Bad", details: [{ path: "title", message: "short" }] });
  });

  it("copes with error bodies that are not JSON", async () => {
    const client = new ApiClient(vi.fn().mockResolvedValue(new Response("<html>oops</html>", { status: 502 })));
    await expect(client.get("/api/x")).rejects.toMatchObject({ status: 502, code: "error" });
  });

  it("calls onUnauthorized on 401", async () => {
    const onUnauthorized = vi.fn();
    const client = new ApiClient(vi.fn().mockResolvedValue(reply(401, { error: { code: "unauthorized", message: "no" } })));
    client.configure(() => "t", onUnauthorized);
    await expect(client.get("/api/x")).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it("reports network failures in plain words", async () => {
    const client = new ApiClient(vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const err = await client.get("/api/x").catch((e) => e);
    expect(err).toMatchObject({ status: 0, code: "network_error" });
    expect(errorMessage(err)).toMatch(/Cannot reach the server/);
    expect(errorMessage(new Error("secret internals"))).toBe("Something went wrong. Please try again.");
  });

  it("downloads a response as a file", async () => {
    const client = new ApiClient(vi.fn().mockResolvedValue(new Response('{"a":1}', { status: 200 })));
    const click = vi.fn();
    const anchor = { click, href: "", download: "" } as unknown as HTMLAnchorElement;
    vi.spyOn(document, "createElement").mockReturnValueOnce(anchor);
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    await client.download("/api/users/me/export", "mine.json");
    expect(anchor.download).toBe("mine.json");
    expect(click).toHaveBeenCalled();
  });
  
  it("turns string error payloads (stats-service) into ApiError", async () => {
    const client = new ApiClient(vi.fn().mockResolvedValue(reply(500, { error: "Failed to fetch leaderboard" })));
    const err = await client.get("/api/stats/leaderboard").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 500, code: "error", message: "Failed to fetch leaderboard" });
  });
});
