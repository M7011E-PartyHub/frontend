export interface PlayerInfo {
  playerId: string;
  nickname: string;
  isHost: boolean;
  joinedAt: string;
}

export interface RoomState {
  code: string;
  hostId: string;
  status: string;
  gameType: string;
  maxPlayers: number;
  createdAt: string;
  players: PlayerInfo[];
}