import { UserManager, WebStorageStateStore, type User } from "oidc-client-ts";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../api/client";
import { authority, config } from "../config";
import { rolesFromToken } from "./roles";

interface AuthState {
  loading: boolean;
  authenticated: boolean;
  userId?: string;
  name?: string;
  token?: string;
  roles: string[];
  login: (returnTo?: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Called by the /callback route once Keycloak redirects back. Returns the page to open next. */
  completeLogin: () => Promise<string>;
}

const AuthContext = createContext<AuthState | null>(null);

function createManager(): UserManager {
  return new UserManager({
    authority,
    client_id: config.clientId,
    redirect_uri: `${window.location.origin}/callback`,
    post_logout_redirect_uri: window.location.origin,
    response_type: "code", // authorization code with PKCE (public client, no secret in the browser)
    scope: "openid profile",
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
    automaticSilentRenew: true,
  });
}

export function AuthProvider({ children, manager }: { children: ReactNode; manager?: UserManager }) {
  const um = useMemo(() => manager ?? createManager(), [manager]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    um.getUser()
      .then((u) => active && setUser(u && !u.expired ? u : null))
      .finally(() => active && setLoading(false));
    const onLoaded = (u: User) => setUser(u);
    const onGone = () => setUser(null);
    um.events.addUserLoaded(onLoaded);
    um.events.addUserUnloaded(onGone);
    um.events.addAccessTokenExpired(onGone);
    return () => {
      active = false;
      um.events.removeUserLoaded(onLoaded);
      um.events.removeUserUnloaded(onGone);
      um.events.removeAccessTokenExpired(onGone);
    };
  }, [um]);

  const login = useCallback((returnTo?: string) => um.signinRedirect({ state: returnTo ?? "/" }), [um]);
  const logout = useCallback(async () => {
    await um.signoutRedirect();
  }, [um]);
  const completeLogin = useCallback(async () => {
    const u = await um.signinRedirectCallback();
    setUser(u);
    return typeof u.state === "string" && u.state.startsWith("/") ? u.state : "/";
  }, [um]);

  const token = user?.access_token;
  useEffect(() => {
    api.configure(() => token, () => void um.removeUser());
  }, [token, um]);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      authenticated: !!user && !user.expired,
      userId: user?.profile.sub,
      name: (user?.profile.given_name as string | undefined) ?? (user?.profile.preferred_username as string | undefined),
      token,
      roles: rolesFromToken(token),
      login,
      logout,
      completeLogin,
    }),
    [loading, user, token, login, logout, completeLogin],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
