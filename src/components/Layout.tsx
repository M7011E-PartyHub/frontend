import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

/**
 * Shared application shell rendered around all routes.
 * Displays top navigation links, current username, and Login/Logout controls.
 */
export function Layout() {
  const { user, login, logout } = useAuth();

  return (
    <div>
      <header style={{ display: "flex", gap: "1rem", padding: "1rem", borderBottom: "1px solid #ccc" }}>
        <Link to="/">PartyHub</Link>
        <Link to="/leaderboard">Leaderboard</Link>
        <Link to="/history">My History</Link>
        <div style={{ marginLeft: "auto" }}>
          {user ? (
            <>
              <span style={{ marginRight: "0.75rem" }}>
                {user.profile.preferred_username ?? user.profile.sub}
              </span>
              <button onClick={() => void logout()}>Logout</button>
            </>
          ) : (
            <button onClick={() => void login()}>Login</button>
          )}
        </div>
      </header>
      {/* Active child route renders here */}
      <main style={{ padding: "1rem" }}>
        <Outlet />
      </main>
    </div>
  );
}