export interface Player {
  id: string;
  name: string;
  avatar?: string;
  points: number;
  boardPoints: number; // For tie-breaking
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  isParticipating: boolean;
}

export interface Match {
  id: string;
  player1Id: string;
  player2Id: string;
  score1: number;
  score2: number;
  winnerId?: string; // null if draw
  isCompleted: boolean;
  boardNumber?: number;
}

export interface Round {
  id: number;
  matches: Match[];
  isCompleted: boolean;
}

export interface TournamentState {
  players: Player[];
  rounds: Round[];
  currentRound: number;
}
