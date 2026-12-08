import React from "react";
import { Player, Round, Match } from "../types";
import { X, History, Trophy, Medal, Swords } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PlayerHistoryProps {
  player: Player;
  rounds: Round[];
  players: Player[];
  onClose: () => void;
}

export const PlayerHistory: React.FC<PlayerHistoryProps> = ({ player, rounds, players, onClose }) => {
  const playerMatches = rounds.flatMap(r => 
    r.matches
      .filter(m => m.player1Id === player.id || m.player2Id === player.id)
      .map(m => ({ ...m, roundId: r.id }))
  ).sort((a, b) => b.roundId - a.roundId);

  const getPlayerName = (id: string) => {
    if (id === "BYE") return "BYE";
    return players.find(p => p.id === id)?.name || "Unknown";
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl relative"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-slate-900 flex items-center justify-center text-white text-xl font-bold shadow-sm">
              {player.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{player.name}</h2>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider flex items-center gap-2">
                <History className="w-3 h-3" /> Performance History
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-900"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(80vh-100px)] custom-scrollbar relative z-10">
          {/* Stats Summary */}
          <div className="grid grid-cols-4 gap-3 mb-8">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Played</div>
              <div className="text-lg font-bold text-slate-900">{player.matchesPlayed}</div>
            </div>
            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-center">
              <div className="text-[10px] uppercase font-bold tracking-wider text-emerald-600 mb-1">Wins</div>
              <div className="text-lg font-bold text-emerald-700">{player.wins}</div>
            </div>
            <div className="bg-rose-50 p-3 rounded-xl border border-rose-100 text-center">
              <div className="text-[10px] uppercase font-bold tracking-wider text-rose-600 mb-1">Losses</div>
              <div className="text-lg font-bold text-rose-700">{player.losses}</div>
            </div>
            <div className="bg-slate-900 p-3 rounded-xl text-center">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">Points</div>
              <div className="text-lg font-bold text-white">{player.points}</div>
            </div>
          </div>

          <div className="space-y-3">
            {playerMatches.map((match, idx) => {
              const isPlayer1 = match.player1Id === player.id;
              const opponentId = isPlayer1 ? match.player2Id : match.player1Id;
              const playerScore = isPlayer1 ? match.score1 : match.score2;
              const opponentScore = isPlayer1 ? match.score2 : match.score1;
              const isWin = match.winnerId === player.id;
              const isDraw = !match.winnerId && match.isCompleted;

              return (
                <motion.div
                  key={`${match.roundId}-${match.id}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">
                      RD {match.roundId}
                    </div>
                    <div className="min-w-0">
                      <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Opponent</div>
                      <div className="text-slate-900 font-semibold truncate">
                        {getPlayerName(opponentId)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <div className="text-slate-900 font-bold text-xl tracking-tight">
                        {playerScore} <span className="text-slate-300 mx-1">-</span> {opponentScore}
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                      isWin ? "bg-emerald-100 text-emerald-700" :
                      isDraw ? "bg-slate-100 text-slate-600" :
                      "bg-rose-100 text-rose-700"
                    }`}>
                      {isWin ? "Win" : isDraw ? "Draw" : "Loss"}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            {playerMatches.length === 0 && (
              <div className="text-center py-12">
                <Swords className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">No match history found</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
