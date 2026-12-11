import { type ReactNode } from "react";
import { useAuth } from "../auth/AuthContext";

/**
 * Route guard that blocks unauthenticated users from viewing protected pages
 * (e.g., Personal History, Profile, Question Packs) and offers a Keycloak sign-in button.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, login } = useAuth();

  if (loading) return <p>Checking session...</p>;

  if (!user) {
    return (
      <div>
        <h2>Sign in required</h2>
        <button onClick={() => void login()}>Sign in with Keycloak</button>
      </div>
    );
  }

  return <>{children}</>;
}