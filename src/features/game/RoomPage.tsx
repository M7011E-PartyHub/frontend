import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { Socket } from "socket.io-client";
import { errorMessage } from "../../api/client";
import { useAuth } from "../../auth/AuthProvider";
import { Badge, Banner, Button, Spinner } from "../../components/ui";
import { getRoom, leaveRoom } from "./api";
import { createGameSocket } from "./socket";
import type { RoomState } from "./types";

export function RoomPage() {
  const { code: rawCode = "" } = useParams();
  const code = rawCode.trim().toUpperCase();
  const auth = useAuth();
  const navigate = useNavigate();

  const socketRef = useRef<Socket | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!code || !auth.token) return;

    let active = true;
    const socket = createGameSocket(auth.token);
    socketRef.current = socket;

    getRoom(code).then(
      (r) => active && setRoom(r),
      (e) => active && setError(errorMessage(e)),
    );

    socket.on("connect", () => {
      socket.emit("room:join", { code }, (ack: { ok: boolean; error?: string; room?: RoomState }) => {
        if (!active) return;
        if (!ack.ok) {
          setError(ack.error ?? "Could not join room.");
          return;
        }
        if (ack.room) {
          setRoom(ack.room);
          setError(null);
        }
      });
    });

    socket.on("connect_error", (err) => {
      if (active) setError(`Connection error: ${err.message}`);
    });

    socket.on("lobby:updated", (updated: RoomState) => {
      if (active) setRoom(updated);
    });

    socket.on("trivia:question", () => {
      if (active) {
        setRoom((prev) => (prev ? { ...prev, status: "playing" } : prev));
      }
    });

    return () => {
      active = false;
      socket.disconnect();
      socketRef.current = null;
    };
  }, [code, auth.token]);

  function onStartGame() {
    if (!socketRef.current) return;
    setError(null);
    setStarting(true);
    socketRef.current.emit(
      "game:start",
      { code },
      (ack: { ok: boolean; error?: string }) => {
        setStarting(false);
        if (!ack.ok) {
          setError(ack.error ?? "Failed to start game.");
        } else {
          setRoom((prev) => (prev ? { ...prev, status: "playing" } : prev));
        }
      },
    );
  }

  async function onLeave() {
    setLeaving(true);
    try {
      await leaveRoom(code);
    } catch {
      // Ignore errors if the room is already closed
    } finally {
      socketRef.current?.disconnect();
      navigate("/play");
    }
  }

  if (!room && !error) return <Spinner label="Connecting to room…" />;

  if (!room && error) {
    return (
      <div className="stack">
        <Banner kind="error">{error}</Banner>
        <div>
          <Link to="/play" className="btn btn-secondary">
            Back to Play
          </Link>
        </div>
      </div>
    );
  }

  const isHost = room!.hostId === auth.userId;

  return (
    <div className="stack">
      <div className="row between">
        <div>
          <h1>Room {room!.code}</h1>
          <p className="muted small">Share this 5-letter code with other players.</p>
        </div>
        <div className="actions">
          <Badge tone={room!.status === "lobby" ? "good" : "warn"}>{room!.status}</Badge>
          <Button variant="ghost" disabled={leaving} onClick={() => void onLeave()}>
            Leave
          </Button>
        </div>
      </div>

      {error && <Banner kind="error">{error}</Banner>}

      {room!.status !== "lobby" ? (
        <section className="card stack">
          <h2>Game started!</h2>
          <p className="muted">Trivia v1 screen will be wired in here in Step 2.</p>
        </section>
      ) : (
        <section className="card stack">
          <div className="row between">
            <h2>
              Players ({room!.players.length}/{room!.maxPlayers})
            </h2>
            {isHost ? (
              <Button disabled={starting} onClick={onStartGame}>
                {starting ? "Starting…" : "Start Game"}
              </Button>
            ) : (
              <span className="muted small">Waiting for host to start…</span>
            )}
          </div>

          <ul className="list">
            {room!.players.map((p) => (
              <li key={p.playerId} className="list-item">
                <span>
                  {p.nickname} {p.playerId === auth.userId && <span className="muted small">(you)</span>}
                </span>
                {p.isHost && <Badge tone="good">host</Badge>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}