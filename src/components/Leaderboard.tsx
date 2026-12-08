import React from "react";
import { Player } from "../types";
import { Trophy, Medal, Crown } from "lucide-react";
import { motion } from "motion/react";

interface LeaderboardProps {
  players: Player[];
  onViewHistory: (player: Player) => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ players, onViewHistory }) => {
  const sortedPlayers = [...players].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    return b.boardPoints - a.boardPoints;
  });

  const top8 = sortedPlayers.slice(0, 8);

  return (
    <div className="card p-4 sm:p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-slate-900">
        <Trophy className="w-6 h-6 text-amber-500" />
        Global Rankings
      </h2>

      <div className="space-y-2">
        {sortedPlayers.map((player, index) => {
          const isTop8 = index < 8;
          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                isTop8
                  ? "bg-slate-50 border-slate-200"
                  : "bg-white border-slate-100"
              }`}
            >
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="w-6 sm:w-8 text-slate-400 font-mono text-xs sm:text-sm font-bold">
                  {index < 9 ? `0${index + 1}` : index + 1}
                </div>
                <div 
                  className="flex items-center gap-2 sm:gap-3 cursor-pointer group/player"
                  onClick={() => onViewHistory(player)}
                >
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-white font-bold shadow-sm shrink-0 transition-transform group-hover/player:scale-105 ${
                    index === 0 ? "bg-amber-500" : index === 1 ? "bg-slate-400" : index === 2 ? "bg-amber-700" : "bg-slate-900"
                  }`}>
                    {index === 0 ? <Crown className="w-4 h-4 sm:w-6 sm:h-6" /> : player.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-slate-900 font-semibold flex items-center gap-1 sm:gap-2 truncate">
                      <span className="truncate group-hover/player:underline">{player.name}</span>
                      {isTop8 && <Medal className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />}
                      {player.isParticipating && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Active in tournament" />}
                    </div>
                    <div className="text-slate-400 text-[10px] sm:text-xs truncate font-bold uppercase tracking-wider">
                      {player.matchesPlayed} Matches • {player.wins}W {player.draws}D {player.losses}L
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0 ml-2">
                <div className="text-slate-900 font-bold text-sm sm:text-lg">{player.points} PTS</div>
                <div className="text-slate-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider">{player.boardPoints} BP</div>
              </div>
            </motion.div>
          );
        })}
        {players.length === 0 && (
          <p className="text-slate-400 text-center py-8 italic text-sm">No ranking data available.</p>
        )}
      </div>

      {players.length >= 8 && (
        <div className="mt-8 p-6 bg-slate-900 text-white rounded-xl shadow-lg">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2 uppercase tracking-widest text-xs">
            <Crown className="w-4 h-4 text-amber-400" />
            Elite Squad (Top 8)
          </h3>
          <div className="flex flex-wrap gap-2">
            {top8.map((p) => (
              <span key={p.id} className="bg-white/10 text-white/90 px-3 py-1 rounded-lg text-xs font-bold border border-white/10 uppercase tracking-tight">
                {p.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
