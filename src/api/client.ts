export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: { path: string; message: string }[],
  ) {
    super(message);
  }
}

type TokenProvider = () => string | undefined;

/** Small fetch wrapper: adds the Keycloak token and turns the services' error shape into ApiError. */
export class ApiClient {
  private getToken: TokenProvider = () => undefined;
  private onUnauthorized: () => void = () => undefined;

  constructor(private readonly fetchImpl: typeof fetch = (...a) => fetch(...a)) {}

  configure(getToken: TokenProvider, onUnauthorized: () => void): void {
    this.getToken = getToken;
    this.onUnauthorized = onUnauthorized;
  }

  private async send(method: string, path: string, body?: unknown): Promise<Response> {
    const headers: Record<string, string> = { Accept: "application/json" };
    const token = this.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    let res: Response;
    try {
      res = await this.fetchImpl(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch {
      throw new ApiError(0, "network_error", "Cannot reach the server. Check your connection and try again.");
    }
    if (res.ok) return res;
    if (res.status === 401) this.onUnauthorized();
    let payload: { error?: string | { code?: string; message?: string; details?: ApiError["details"] } } = {};
    try {
      payload = await res.json();
    } catch {
      /* not JSON */
    }
    const errObj = typeof payload.error === "object" && payload.error !== null ? payload.error : undefined;
    const errMsg = typeof payload.error === "string" ? payload.error : errObj?.message;
    throw new ApiError(res.status, errObj?.code ?? "error", errMsg ?? `Request failed (${res.status})`, errObj?.details);
  }

  async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await this.send(method, path, body);
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  get = <T>(path: string) => this.request<T>("GET", path);
  post = <T>(path: string, body?: unknown) => this.request<T>("POST", path, body ?? {});
  put = <T>(path: string, body: unknown) => this.request<T>("PUT", path, body);
  delete = <T = void>(path: string) => this.request<T>("DELETE", path);

  /** Downloads a JSON response as a file (used for "download my data"). */
  async download(path: string, filename: string): Promise<void> {
    const res = await this.send("GET", path);
    const blob = new Blob([await res.text()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}

export const api = new ApiClient();

export const errorMessage = (err: unknown): string =>
  err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
