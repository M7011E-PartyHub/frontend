import { io, type Socket } from "socket.io-client";

export function createGameSocket(token: string): Socket {
  return io({
    path: "/ws",
    auth: { token },
  });
}