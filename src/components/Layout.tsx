import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { isMember, isStaff } from "../auth/roles";
import { Button } from "./ui";

export function Layout() {
  const auth = useAuth();
  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand">
          🎉 PartyHub
        </NavLink>
        <nav aria-label="Main">
          <NavLink to="/leaderboard">Leaderboard</NavLink>
          {auth.authenticated && (
            <>
              <NavLink to="/play">Play</NavLink>
              <NavLink to="/history">History</NavLink>
              <NavLink to="/packs">Packs</NavLink>
              {isMember(auth.roles) && <NavLink to="/friends">Friends</NavLink>}
              <NavLink to="/profile">Profile</NavLink>
              {isStaff(auth.roles) && <NavLink to="/moderation">Moderation</NavLink>}
            </>
          )}
        </nav>
        <div className="topbar-end">
          {auth.authenticated ? (
            <>
              <span className="muted small">{auth.name}</span>
              <Button variant="ghost" onClick={() => void auth.logout()}>
                Sign out
              </Button>
            </>
          ) : (
            <Button onClick={() => void auth.login()}>Sign in</Button>
          )}
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
