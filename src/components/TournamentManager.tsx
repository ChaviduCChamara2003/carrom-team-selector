import React, { useState } from "react";
import { Player, Round, Match } from "../types";
import { Play, CheckCircle2, Swords, ChevronRight, ChevronLeft, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TournamentManagerProps {
  players: Player[];
  rounds: Round[];
  currentRoundIndex: number;
  onStartRound: () => void;
  onUpdateMatch: (roundId: number, matchId: string, score1: number, score2: number) => void;
  onCompleteRound: () => void;
  onPrevRound: () => void;
  onNextRound: () => void;
  onAddCustomMatch: (p1: string, p2: string) => void;
  onDeleteMatch: (roundId: number, matchId: string) => void;
  onUpdateBoard: (roundId: number, matchId: string, board: number) => void;
  onMoveMatchToRound: (currentRoundId: number, matchId: string, targetRoundId: number) => void;
  onAddByeMatch: (playerId: string) => void;
}

export const TournamentManager: React.FC<TournamentManagerProps> = ({
  players,
  rounds,
  currentRoundIndex,
  onStartRound,
  onUpdateMatch,
  onCompleteRound,
  onPrevRound,
  onNextRound,
  onAddCustomMatch,
  onDeleteMatch,
  onUpdateBoard,
  onMoveMatchToRound,
  onAddByeMatch,
}) => {
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [showByeManager, setShowByeManager] = useState(false);
  const [p1Id, setP1Id] = useState("");
  const [p2Id, setP2Id] = useState("");
  const [editingBoardId, setEditingBoardId] = useState<string | null>(null);
  const [editingRoundId, setEditingRoundId] = useState<string | null>(null);
  const [tempBoard, setTempBoard] = useState("");
  const [tempRound, setTempRound] = useState("");

  const currentRound = rounds[currentRoundIndex];

  const getPlayerName = (id: string) => {
    if (id === "BYE") return "BYE (Free Win)";
    return players.find((p) => p.id === id)?.name || "Unknown";
  };

  const getByesForPlayer = (playerId: string) => {
    return rounds.flatMap(r => r.matches).filter(m => (m.player1Id === playerId || m.player2Id === playerId) && (m.player1Id === "BYE" || m.player2Id === "BYE")).length;
  };

  return (
    <div className="card p-4 sm:p-6 min-h-[500px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <h2 className="text-xl font-bold flex items-center gap-3 text-slate-900">
          <Swords className="w-6 h-6 text-slate-400" />
          Tournament Control
        </h2>
        {rounds.length > 0 && (
          <div className="flex items-center justify-between sm:justify-end gap-4 bg-slate-50 p-2 rounded-lg border border-slate-200">
            <button
              onClick={onPrevRound}
              disabled={currentRoundIndex === 0}
              className="p-1 text-slate-400 hover:text-slate-900 disabled:opacity-20 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <span className="text-slate-900 font-mono font-bold text-xs uppercase tracking-wider">
              Round {currentRoundIndex + 1} / {rounds.length}
            </span>
            <button
              onClick={onNextRound}
              disabled={currentRoundIndex === rounds.length - 1}
              className="p-1 text-slate-400 hover:text-slate-900 disabled:opacity-20 transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>

      {!currentRound ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-200 shadow-sm">
            <Play className="w-10 h-10 text-slate-900 ml-1" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Tournament Ready</h3>
          <p className="text-slate-500 mb-8 max-w-xs text-sm font-medium">
            {players.filter(p => p.isParticipating).length} active participants ready for pairing. 
            (Minimum 2 required)
          </p>
          <button
            onClick={onStartRound}
            disabled={players.filter(p => p.isParticipating).length < 2}
            className="btn-primary flex items-center gap-2 px-8 py-3"
          >
            <Play className="w-5 h-5" />
            Start Round 1
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Custom Match & Controls */}
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setShowCustomForm(!showCustomForm)}
              className="bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-slate-200 transition-all flex items-center gap-2 shadow-sm"
            >
              <Play className="w-4 h-4" />
              {showCustomForm ? "Cancel Manual Pairing" : "Manual Pairing"}
            </button>
            <button
              onClick={() => setShowByeManager(!showByeManager)}
              className="bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-slate-200 transition-all flex items-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              {showByeManager ? "Close Bye Manager" : "Manage Byes"}
            </button>
          </div>

          {showByeManager && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-6"
            >
              <h4 className="text-slate-900 text-[10px] font-bold mb-4 uppercase tracking-wider flex items-center gap-2">
                <History className="w-4 h-4 text-slate-400" />
                Bye Allocation
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {players.filter(p => p.isParticipating).map(player => {
                  const byeCount = getByesForPlayer(player.id);
                  const hasByeInCurrentRound = currentRound?.matches.some(m => (m.player1Id === player.id || m.player2Id === player.id) && (m.player1Id === "BYE" || m.player2Id === "BYE"));
                  
                  return (
                    <div key={player.id} className="bg-white border border-slate-100 p-3 rounded-lg flex items-center justify-between shadow-sm">
                      <div className="min-w-0">
                        <div className="text-slate-900 text-xs font-bold truncate">{player.name}</div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Byes: {byeCount}</div>
                      </div>
                      <button
                        onClick={() => onAddByeMatch(player.id)}
                        disabled={hasByeInCurrentRound}
                        className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${
                          hasByeInCurrentRound 
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                            : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        {hasByeInCurrentRound ? "Assigned" : "Assign Bye"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {showCustomForm && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-6"
            >
              <h4 className="text-slate-900 text-[10px] font-bold mb-4 uppercase tracking-wider">Manual Pairing Override</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <select
                  value={p1Id}
                  onChange={(e) => setP1Id(e.target.value)}
                  className="input-field text-xs font-bold"
                >
                  <option value="">Select Player 1</option>
                  {players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select
                  value={p2Id}
                  onChange={(e) => setP2Id(e.target.value)}
                  className="input-field text-xs font-bold"
                >
                  <option value="">Select Player 2</option>
                  {players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <button
                onClick={() => {
                  if (p1Id && p2Id && p1Id !== p2Id) {
                    onAddCustomMatch(p1Id, p2Id);
                    setP1Id("");
                    setP2Id("");
                    setShowCustomForm(false);
                  }
                }}
                disabled={!p1Id || !p2Id || p1Id === p2Id}
                className="w-full btn-primary py-2 text-xs uppercase tracking-wider"
              >
                Create Match
              </button>
            </motion.div>
          )}

          {/* Summary Dashboard */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="bg-white p-3 rounded-xl border border-slate-200 text-center shadow-sm">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Matches</div>
              <div className="text-xl font-bold text-slate-900">{currentRound.matches.length}</div>
            </div>
            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-center shadow-sm">
              <div className="text-[10px] uppercase font-bold tracking-wider text-emerald-600 mb-1">Completed</div>
              <div className="text-xl font-bold text-emerald-700">{currentRound.matches.filter(m => m.isCompleted).length}</div>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center shadow-sm">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Pending</div>
              <div className="text-xl font-bold text-slate-900">{currentRound.matches.filter(m => !m.isCompleted).length}</div>
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200 text-center shadow-sm">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Boards</div>
              <div className="text-xl font-bold text-slate-900">{currentRound.matches.length}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {currentRound.matches.map((match) => (
                <motion.div
                  key={match.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-xl border transition-all relative overflow-hidden ${
                    match.isCompleted 
                      ? "bg-slate-50 border-slate-100" 
                      : "bg-white border-slate-200 shadow-sm"
                  }`}
                >
                  {/* Board Number Badge */}
                  <div className="absolute top-0 right-0 flex">
                    <div 
                      onClick={() => {
                        setEditingRoundId(match.id);
                        setTempRound(String(currentRound.id));
                      }}
                      className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-bl-lg cursor-pointer hover:bg-slate-100 transition-colors border-l border-slate-200 ${
                        match.isCompleted ? "bg-slate-100 text-slate-400" : "bg-slate-900 text-white"
                      }`}
                    >
                      {editingRoundId === match.id ? (
                        <input
                          type="number"
                          value={tempRound}
                          onChange={(e) => setTempRound(e.target.value)}
                          onBlur={() => {
                            onMoveMatchToRound(currentRound.id, match.id, parseInt(tempRound) || 0);
                            setEditingRoundId(null);
                          }}
                          autoFocus
                          className="w-8 bg-transparent text-white focus:outline-none"
                        />
                      ) : (
                        `RD-${currentRound.id}`
                      )}
                    </div>
                    <div 
                      onClick={() => {
                        setEditingBoardId(match.id);
                        setTempBoard(String(match.boardNumber || ""));
                      }}
                      className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-bl-lg cursor-pointer hover:bg-slate-100 transition-colors ${
                        match.isCompleted ? "bg-slate-100 text-slate-400" : "bg-slate-900 text-white"
                      }`}
                    >
                      {editingBoardId === match.id ? (
                        <input
                          type="number"
                          value={tempBoard}
                          onChange={(e) => setTempBoard(e.target.value)}
                          onBlur={() => {
                            onUpdateBoard(currentRound.id, match.id, parseInt(tempBoard) || 0);
                            setEditingBoardId(null);
                          }}
                          autoFocus
                          className="w-8 bg-transparent text-white focus:outline-none"
                        />
                      ) : (
                        `BD-${match.boardNumber || "?"}`
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 mt-2">
                    <div className="flex-1 text-center min-w-0">
                      <div className="text-slate-900 font-semibold mb-2 truncate text-xs">
                        {getPlayerName(match.player1Id)}
                      </div>
                      <div className="relative inline-block">
                        <input
                          type="number"
                          min="0"
                          value={match.score1}
                          onChange={(e) => onUpdateMatch(currentRound.id, match.id, parseInt(e.target.value) || 0, match.score2)}
                          disabled={currentRound.isCompleted || match.player2Id === "BYE"}
                          className="w-14 sm:w-16 bg-white border border-slate-200 rounded-lg py-2 text-center text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-slate-900/10 text-sm sm:text-base"
                        />
                      </div>
                    </div>
                    <div className="text-slate-300 font-bold italic text-[10px] pt-6 uppercase">vs</div>
                    <div className="flex-1 text-center min-w-0">
                      <div className="text-slate-900 font-semibold mb-2 truncate text-xs">
                        {getPlayerName(match.player2Id)}
                      </div>
                      <div className="relative inline-block">
                        <input
                          type="number"
                          min="0"
                          value={match.score2}
                          onChange={(e) => onUpdateMatch(currentRound.id, match.id, match.score1, parseInt(e.target.value) || 0)}
                          disabled={currentRound.isCompleted || match.player2Id === "BYE"}
                          className="w-14 sm:w-16 bg-white border border-slate-200 rounded-lg py-2 text-center text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-slate-900/10 text-sm sm:text-base"
                        />
                      </div>
                    </div>
                  </div>

                  {match.isCompleted && (
                    <div className="mt-4 pt-3 border-t border-slate-100 text-center">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                        {match.winnerId ? `Winner: ${getPlayerName(match.winnerId)}` : "Result: Draw"}
                      </div>
                    </div>
                  )}

                  {!match.isCompleted && match.player2Id !== "BYE" && (
                    <div className="mt-4 flex justify-between items-center">
                      <div className="flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
                        <span className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">In Progress</span>
                      </div>
                      <button
                        onClick={() => {
                          if (window.confirm("Delete this match?")) {
                            onDeleteMatch(currentRound.id, match.id);
                          }
                        }}
                        className="text-rose-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  
                  {match.isCompleted && (
                    <div className="mt-2 flex justify-end">
                      <button
                        onClick={() => {
                          if (window.confirm("Delete this match?")) {
                            onDeleteMatch(currentRound.id, match.id);
                          }
                        }}
                        className="text-rose-300 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {!currentRound.isCompleted && (
            <div className="flex justify-center pt-8">
              <button
                onClick={onCompleteRound}
                className="btn-primary flex items-center gap-2 px-8 py-3 uppercase tracking-wider"
              >
                <CheckCircle2 className="w-5 h-5" />
                Complete Round {currentRoundIndex + 1}
              </button>
            </div>
          )}

          {currentRound.isCompleted && currentRoundIndex === rounds.length - 1 && (
            <div className="flex justify-center pt-8">
              <button
                onClick={onStartRound}
                className="btn-primary flex items-center gap-2 px-8 py-3 uppercase tracking-wider"
              >
                <Play className="w-5 h-5" />
                Start Next Round
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
