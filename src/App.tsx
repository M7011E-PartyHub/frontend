import { Link, Route, Routes } from "react-router-dom";
import { Callback, RequireAuth } from "./auth/Guards";
import { useAuth } from "./auth/AuthProvider";
import { Layout } from "./components/Layout";
import { Button } from "./components/ui";
import { FriendsPage } from "./features/friends/FriendsPage";
import { ModerationPage } from "./features/moderation/ModerationPage";
import { PackEditorPage } from "./features/packs/PackEditorPage";
import { PackPage } from "./features/packs/PackPage";
import { PacksPage } from "./features/packs/PacksPage";
import { ProfilePage } from "./features/profile/ProfilePage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { HistoryPage } from "./pages/HistoryPage";
import { PlayPage } from "./features/game/PlayPage";
import { RoomPage } from "./features/game/RoomPage";

function Home() {
  const auth = useAuth();
  return (
    <div className="hero stack">
      <h1>Party games with friends, in seconds.</h1>
      <p className="lead">Share a 5-letter code and play on your phones. Write your own question packs and share them with friends.</p>
      {auth.authenticated ? (
        <div className="actions">
          <Link to="/play" className="btn btn-primary">
            Play now
          </Link>
          <Link to="/packs" className="btn btn-secondary">
            Browse packs
          </Link>
        </div>
      ) : (
        <Button onClick={() => void auth.login()}>Sign in to start</Button>
      )}
    </div>
  );
}

const NotFound = () => (
  <div className="stack">
    <h1>Page not found</h1>
    <Link to="/">Go home</Link>
  </div>
);

export function App() {
  return (
    <Routes>
      <Route path="/callback" element={<Callback />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route
          path="/history"
          element={
            <RequireAuth>
              <HistoryPage />
            </RequireAuth>
          }
        />
        <Route path="/packs" element={<RequireAuth><PacksPage /></RequireAuth>} />
        <Route path="/packs/new" element={<RequireAuth><PackEditorPage /></RequireAuth>} />
        <Route path="/packs/:id" element={<RequireAuth><PackPage /></RequireAuth>} />
        <Route path="/packs/:id/edit" element={<RequireAuth><PackEditorPage /></RequireAuth>} />
        <Route path="/friends" element={<RequireAuth><FriendsPage /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/moderation" element={<RequireAuth staff><ModerationPage /></RequireAuth>} />
        <Route path="/play" element={<RequireAuth><PlayPage /></RequireAuth>} />
        <Route path="/rooms/:code" element={<RequireAuth><RoomPage /></RequireAuth>} />
        <Route path="*" element={<NotFound />} />
        
      </Route>
      
    </Routes>
  );
}
