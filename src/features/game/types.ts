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

export interface PlayerRanking {
  playerId: string;
  nickname: string;
  score: number;
  rank: number;
}

export interface TriviaQuestionPayload {
  questionIndex: number;
  totalQuestions: number;
  id: string;
  question: string;
  choices: string[];
  startedAt: number;
  durationMs: number;
}

export interface TriviaAnswerProgress {
  playerId: string;
  answeredCount: number;
  totalPlayers: number;
}

export interface TriviaPlayerRoundResult {
  playerId: string;
  nickname: string;
  choiceIndex: number | null;
  correct: boolean;
  pointsEarned: number;
  totalScore: number;
}

export interface TriviaRoundResultPayload {
  questionIndex: number;
  totalQuestions: number;
  correctIndex: number;
  results: TriviaPlayerRoundResult[];
  rankings: PlayerRanking[];
}

export interface GameFinishedPayload {
  roomCode: string;
  gameType: string;
  startedAt: string;
  finishedAt: string;
  rankings: PlayerRanking[];
}