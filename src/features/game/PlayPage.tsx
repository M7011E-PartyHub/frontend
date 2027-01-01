import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { errorMessage } from "../../api/client";
import { useAuth } from "../../auth/AuthProvider";
import { Banner, Button, Field } from "../../components/ui";
import { createRoom, joinRoom } from "./api";

export function PlayPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [nickname, setNickname] = useState(auth.name ?? "");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveNickname = nickname.trim() || auth.name || "Player";

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const room = await createRoom(effectiveNickname);
      navigate(`/rooms/${room.code}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  async function onJoin(e: FormEvent) {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (cleaned.length !== 5) {
      setError("Enter a 5-letter room code.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const room = await joinRoom(cleaned, effectiveNickname);
      navigate(`/rooms/${room.code}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      <h1>Play Trivia</h1>
      {error && <Banner kind="error">{error}</Banner>}

      <section className="card stack">
        <Field label="Nickname" hint="Shown to other players in the room.">
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={30}
            placeholder="Your nickname"
          />
        </Field>
      </section>

      <section className="card stack">
        <h2>Create a room</h2>
        <p className="muted">Start a new Trivia lobby and share the 5-letter code with friends.</p>
        <form onSubmit={onCreate}>
          <Button type="submit" disabled={busy}>
            {busy ? "Creating…" : "Create room"}
          </Button>
        </form>
      </section>

      <section className="card stack">
        <h2>Join a room</h2>
        <form onSubmit={onJoin} className="row">
          <Field label="Room code" hint="5 letters, e.g. ABCDE">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))}
              maxLength={5}
              placeholder="ABCDE"
              required
            />
          </Field>
          <Button type="submit" variant="secondary" disabled={busy || code.trim().length !== 5}>
            Join room
          </Button>
        </form>
      </section>
    </div>
  );
}