import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { userManager } from "./auth/oidcConfig";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";

/**
 * Handles the OIDC redirect from Keycloak (`/callback`), exchanges the auth code
 * for tokens via PKCE, and redirects the user back to the home page.
 */
function CallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    userManager
      .signinRedirectCallback()
      .then(() => navigate("/", { replace: true }))
      .catch((err) => {
        console.error("OIDC callback failed:", err);
        navigate("/", { replace: true });
      });
  }, [navigate]);

  return <p>Completing sign-in...</p>;
}

/**
 * Root router wiring the shared Layout, OIDC callback, and feature routes.
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<h1>Welcome to PartyHub</h1>} />
            <Route path="/callback" element={<CallbackPage />} />
            <Route path="/leaderboard" element={<h2>Leaderboard (coming in Task 11)</h2>} />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <h2>Personal History (authenticated)</h2>
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}