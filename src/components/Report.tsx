import React from "react";
import { Player, Round, Match } from "../types";
import { FileText, Download, Users, Trophy, Swords, Calendar, History } from "lucide-react";
import { motion } from "motion/react";

interface ReportProps {
  players: Player[];
  rounds: Round[];
}

export const Report: React.FC<ReportProps> = ({ players, rounds }) => {
  const totalMatches = rounds.reduce((acc, r) => acc + r.matches.length, 0);
  const completedMatches = rounds.reduce((acc, r) => acc + r.matches.filter(m => m.isCompleted).length, 0);
  const totalPoints = players.reduce((acc, p) => acc + p.points, 0);

  const getPlayerName = (id: string) => {
    if (id === "BYE") return "BYE";
    return players.find(p => p.id === id)?.name || "Unknown";
  };

  const downloadReport = () => {
    const reportData = {
      tournamentName: "Carrom Tech Pro Tournament",
      generatedAt: new Date().toLocaleString(),
      summary: {
        totalPlayers: players.length,
        totalRounds: rounds.length,
        totalMatches,
        completedMatches
      },
      leaderboard: players.sort((a, b) => b.points - a.points).map(p => ({
        name: p.name,
        points: p.points,
        wins: p.wins,
        losses: p.losses,
        draws: p.draws
      })),
      rounds: rounds.map(r => ({
        roundId: r.id,
        matches: r.matches.map(m => ({
          p1: getPlayerName(m.player1Id),
          p2: getPlayerName(m.player2Id),
          score: `${m.score1} - ${m.score2}`,
          winner: m.winnerId ? getPlayerName(m.winnerId) : "N/A"
        }))
      }))
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tournament-report-${new Date().getTime()}.json`;
    a.click();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            <FileText className="w-6 h-6 text-slate-400" />
            Tournament Report
          </h2>
          <p className="text-slate-500 text-sm font-medium">Comprehensive data analysis of the tournament state.</p>
        </div>
        <button
          onClick={downloadReport}
          className="btn-secondary flex items-center gap-2 text-sm"
        >
          <Download className="w-4 h-4" />
          Export JSON
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Participants", value: players.length, icon: Users, color: "text-slate-400" },
          { label: "Rounds", value: rounds.length, icon: Calendar, color: "text-slate-400" },
          { label: "Matches", value: totalMatches, icon: Swords, color: "text-slate-400" },
          { label: "Completed", value: `${completedMatches}/${totalMatches}`, icon: Trophy, color: "text-amber-500" },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Live</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Leaderboard Summary */}
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Top Performers</h3>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="p-4 space-y-2">
            {players.sort((a, b) => b.points - a.points).slice(0, 5).map((player, idx) => (
              <div key={player.id} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-400">0{idx + 1}</span>
                  <span className="text-sm font-semibold text-slate-900">{player.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xs font-bold text-emerald-600">{player.points} PTS</div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold">{player.wins}W - {player.losses}L</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Recent Matches</h3>
            <History className="w-4 h-4 text-slate-400" />
          </div>
          <div className="p-4 space-y-2">
            {rounds.flatMap(r => r.matches.map(m => ({ ...m, roundId: r.id }))).slice(-5).reverse().map((match, idx) => (
              <div key={match.id} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-slate-400">RD {match.roundId}</span>
                  <div className="text-xs font-semibold text-slate-900 truncate max-w-[120px]">
                    {getPlayerName(match.player1Id)} vs {getPlayerName(match.player2Id)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-900">{match.score1} - {match.score2}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold">
                    {match.isCompleted ? "Completed" : "Active"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
