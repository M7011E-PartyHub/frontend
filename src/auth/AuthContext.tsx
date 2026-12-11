import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "oidc-client-ts";
import { userManager } from "./oidcConfig";

interface AuthContextValue {
  /** Currently authenticated OIDC user, or null when logged out / expired. */
  user: User | null;
  /** True while checking sessionStorage for an existing OIDC session on initial load. */
  loading: boolean;
  /** Redirects the browser to Keycloak's login page. */
  login: () => Promise<void>;
  /** Ends the Keycloak session and redirects back to the app root. */
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Provides global Keycloak authentication state and login/logout actions
 * to the entire React component tree.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore any active, non-expired session on mount
    userManager.getUser().then((u) => {
      setUser(u && !u.expired ? u : null);
      setLoading(false);
    });

    // Keep React state in sync when oidc-client-ts loads or clears a user
    const onLoaded = (u: User) => setUser(u);
    const onUnloaded = () => setUser(null);

    userManager.events.addUserLoaded(onLoaded);
    userManager.events.addUserUnloaded(onUnloaded);
    return () => {
      userManager.events.removeUserLoaded(onLoaded);
      userManager.events.removeUserUnloaded(onUnloaded);
    };
  }, []);

  const login = () => userManager.signinRedirect();
  const logout = () => userManager.signoutRedirect();

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Convenience hook for reading auth state inside any component wrapped by AuthProvider.
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}