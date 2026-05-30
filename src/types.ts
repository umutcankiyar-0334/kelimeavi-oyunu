export type GameStatus = "LOBBY" | "PLAYING" | "ROUND_END" | "FINISHED";
export type GameMode = "KLASİK" | "KELİME_AVI";
export type DifficultyBand = "KOLAY" | "ORTA" | "ZOR";

export interface Player {
  id: string;
  name: string;
  score: number;
  isActive: boolean;
  isHost: boolean;
}

export interface WordData {
  word: string;
  question: string;
}

export interface ActiveWordState {
  wordLength: number;
  question: string;
  revealedLetters: boolean[]; // array of flags: true if letter is revealed
  potentialPoints: number; // point value of current word
  revealedWord: string; // word with placeholder underscores, e.g., "K_L_M_"
}

export interface WordHuntState {
  letters: string[]; // pool of 8-10 scrambled letters, e.g. ["K", "A", "L", "E", "M", "S", "T", "I"]
  minWordLength: number; // minimum characters allowed to qualify (e.g., 3)
}

export interface GameFeedMessage {
  id: string;
  type: "system" | "join" | "leave" | "correct" | "wrong" | "timeup";
  sender?: string;
  text: string;
  timestamp: number;
}

export interface WordHuntGuess {
  playerId: string;
  name: string;
  word: string;
  points: number;
  isFastest: boolean;
  length: number;
  timeTaken: number; // seconds remaining when submitted
}

export interface Room {
  roomId: string;
  status: GameStatus;
  gameMode: GameMode;
  difficulty: DifficultyBand;
  players: Player[];
  activeWordIndex: number;
  totalWords: number;
  activeWord: ActiveWordState | null; // For Classic Mode
  wordHunt: WordHuntState | null; // For Word Hunt Mode
  timer: number;
  roundGuesses: { playerId: string; name: string; guess: string; isCorrect: boolean }[]; // Classic guesses
  wordHuntRoundGuesses: WordHuntGuess[]; // Word Hunt valid guesses for current round
  lastActive: number; // timestamp
}

// WebSocket message outgoing (Server to Client)
export type ServerMessage =
  | { type: "ROOM_STATE"; payload: { room: Room; activeWordString: string | null } }
  | { type: "ERROR"; payload: { message: string } }
  | { type: "ALERT"; payload: { text: string; alertType: "success" | "warning" | "info" } }
  | { type: "SOUND"; payload: { soundType: "correct" | "wrong" | "letter" | "tick" | "gameover" | "start" } };

// WebSocket message incoming (Client to Server)
export type ClientMessage =
  | { type: "JOIN_ROOM"; payload: { roomId: string; playerId: string; playerName: string } }
  | { type: "CREATE_ROOM"; payload: { playerId: string; playerName: string } }
  | { type: "SET_GAME_MODE"; payload: { gameMode: GameMode } }
  | { type: "START_GAME"; payload: { playerId: string } }
  | { type: "REVEAL_LETTER"; payload: { playerId: string } }
  | { type: "SUBMIT_GUESS"; payload: { playerId: string; guess: string } }
  | { type: "KICK_PLAYER"; payload: { hostPlayerId: string; playerToKickId: string } }
  | { type: "LEAVE_ROOM"; payload: { playerId: string } };
