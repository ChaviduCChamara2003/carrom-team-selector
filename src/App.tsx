import React, { useState, useEffect } from "react";
import { Player, Round, Match, TournamentState } from "./types";
import { PlayerPool } from "./components/PlayerPool";
import { TournamentManager } from "./components/TournamentManager";
import { Leaderboard } from "./components/Leaderboard";
import { ImageEditor } from "./components/ImageEditor";
import { PlayerHistory } from "./components/PlayerHistory";
import { Report } from "./components/Report";
import { getTeamAdvice } from "./services/gemini";
import { Trophy, Users, LayoutDashboard, BrainCircuit, Sparkles, Loader2, History, FileText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem("carrom_players");
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return parsed.map((p: any) => ({
      ...p,
      isParticipating: p.isParticipating ?? true
    }));
  });
  const [rounds, setRounds] = useState<Round[]>(() => {
    const saved = localStorage.getItem("carrom_rounds");
    return saved ? JSON.parse(saved) : [];
  });
  const [currentRoundIndex, setCurrentRoundIndex] = useState(() => {
    const saved = localStorage.getItem("carrom_round_index");
    return saved ? parseInt(saved) : 0;
  });
  const [selectedPlayerHistory, setSelectedPlayerHistory] = useState<Player | null>(null);

  useEffect(() => {
    localStorage.setItem("carrom_players", JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem("carrom_rounds", JSON.stringify(rounds));
  }, [rounds]);

  useEffect(() => {
    localStorage.setItem("carrom_round_index", currentRoundIndex.toString());
  }, [currentRoundIndex]);
  const [activeTab, setActiveTab] = useState<"pool" | "tournament" | "leaderboard" | "studio" | "report">("pool");
  const [advice, setAdvice] = useState<string | null>(null);
  const [isGettingAdvice, setIsGettingAdvice] = useState(false);

  const addPlayer = (name: string) => {
    const newPlayer: Player = {
      id: crypto.randomUUID(),
      name,
      points: 0,
      boardPoints: 0,
      matchesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      isParticipating: true,
    };
    setPlayers([...players, newPlayer]);
  };

  const removePlayer = (id: string) => {
    const player = players.find(p => p.id === id);
    if (player && window.confirm(`Are you sure you want to remove ${player.name} from the participant pool? This will delete all their match history and stats.`)) {
      setPlayers(players.filter((p) => p.id !== id));
    }
  };

  const updatePlayer = (id: string, name: string) => {
    setPlayers(players.map(p => p.id === id ? { ...p, name } : p));
  };

  const toggleParticipation = (id: string) => {
    setPlayers(players.map(p => p.id === id ? { ...p, isParticipating: !p.isParticipating } : p));
  };

  const startRound = () => {
    const activePlayers = players.filter(p => p.isParticipating);
    if (activePlayers.length < 2) return;

    // Swiss-style pairing logic
    // 1. Sort active players by points, then board points
    const sortedPlayers = [...activePlayers].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return b.boardPoints - a.boardPoints;
    });

    // 2. Get match history to avoid repeated matches
    const history: Record<string, string[]> = {};
    rounds.forEach(r => {
      r.matches.forEach(m => {
        if (!history[m.player1Id]) history[m.player1Id] = [];
        if (!history[m.player2Id]) history[m.player2Id] = [];
        history[m.player1Id].push(m.player2Id);
        history[m.player2Id].push(m.player1Id);
      });
    });

    const matches: Match[] = [];
    const pairedIds = new Set<string>();
    const playersToPair = [...sortedPlayers];

    // 3. Pairing algorithm
    while (playersToPair.length >= 2) {
      const p1 = playersToPair.shift()!;
      pairedIds.add(p1.id);

      // Find the best match for p1
      // Ideally someone with similar points they haven't played
      let p2Index = -1;
      for (let i = 0; i < playersToPair.length; i++) {
        const potentialP2 = playersToPair[i];
        const hasPlayed = history[p1.id]?.includes(potentialP2.id);
        if (!hasPlayed) {
          p2Index = i;
          break;
        }
      }

      // If everyone left has been played, just take the next one
      if (p2Index === -1) p2Index = 0;

      const p2 = playersToPair.splice(p2Index, 1)[0];
      pairedIds.add(p2.id);

      matches.push({
        id: crypto.randomUUID(),
        player1Id: p1.id,
        player2Id: p2.id,
        score1: 0,
        score2: 0,
        isCompleted: false,
        boardNumber: matches.length + 1,
      });
    }

    // 4. Handle Bye (odd number of players)
    if (playersToPair.length === 1) {
      const byePlayer = playersToPair[0];
      matches.push({
        id: crypto.randomUUID(),
        player1Id: byePlayer.id,
        player2Id: "BYE", // Special ID for bye
        score1: 25, // Standard carrom game to 25
        score2: 0,
        winnerId: byePlayer.id,
        isCompleted: true,
        boardNumber: matches.length + 1,
      });
    }

    const newRound: Round = {
      id: rounds.length + 1,
      matches,
      isCompleted: false,
    };

    setRounds([...rounds, newRound]);
    setCurrentRoundIndex(rounds.length);
    setActiveTab("tournament");
  };

  const addCustomMatch = (player1Id: string, player2Id: string) => {
    if (rounds.length === 0) {
      const firstRound: Round = { id: 1, matches: [], isCompleted: false };
      setRounds([firstRound]);
      setCurrentRoundIndex(0);
    }
    
    const roundIndex = currentRoundIndex;
    const newMatch: Match = {
      id: crypto.randomUUID(),
      player1Id,
      player2Id,
      score1: 0,
      score2: 0,
      isCompleted: false,
      boardNumber: rounds[roundIndex]?.matches.length + 1 || 1,
    };

    setRounds(rounds.map((r, idx) => idx === roundIndex ? { ...r, matches: [...r.matches, newMatch] } : r));
  };

  const deleteMatch = (roundId: number, matchId: string) => {
    setRounds(rounds.map(r => r.id === roundId ? { ...r, matches: r.matches.filter(m => m.id !== matchId) } : r));
  };

  const updateBoardNumber = (roundId: number, matchId: string, boardNumber: number) => {
    setRounds(rounds.map(r => r.id === roundId ? { ...r, matches: r.matches.map(m => m.id === matchId ? { ...m, boardNumber } : m) } : r));
  };

  const addByeMatch = (playerId: string) => {
    if (rounds.length === 0) {
      const firstRound: Round = { id: 1, matches: [], isCompleted: false };
      setRounds([firstRound]);
      setCurrentRoundIndex(0);
    }
    
    const roundIndex = currentRoundIndex;
    const newMatch: Match = {
      id: crypto.randomUUID(),
      player1Id: playerId,
      player2Id: "BYE",
      score1: 25,
      score2: 0,
      winnerId: playerId,
      isCompleted: true,
      boardNumber: rounds[roundIndex]?.matches.length + 1 || 1,
    };

    setRounds(rounds.map((r, idx) => idx === roundIndex ? { ...r, matches: [...r.matches, newMatch] } : r));
  };

  const moveMatchToRound = (currentRoundId: number, matchId: string, targetRoundId: number) => {
    if (targetRoundId < 1) return;
    
    // Find the match
    const sourceRound = rounds.find(r => r.id === currentRoundId);
    if (!sourceRound) return;
    
    const match = sourceRound.matches.find(m => m.id === matchId);
    if (!match) return;

    // Remove from source
    let updatedRounds = rounds.map(r => 
      r.id === currentRoundId 
        ? { ...r, matches: r.matches.filter(m => m.id !== matchId) } 
        : r
    );

    // Ensure target round exists
    const targetExists = updatedRounds.find(r => r.id === targetRoundId);
    if (!targetExists) {
      // Create rounds up to targetRoundId if they don't exist
      const maxId = Math.max(...updatedRounds.map(r => r.id), 0);
      for (let i = maxId + 1; i <= targetRoundId; i++) {
        updatedRounds.push({ id: i, matches: [], isCompleted: false });
      }
    }

    // Add to target
    updatedRounds = updatedRounds.map(r => 
      r.id === targetRoundId 
        ? { ...r, matches: [...r.matches, match] } 
        : r
    );

    // Sort rounds by ID just in case
    updatedRounds.sort((a, b) => a.id - b.id);

    setRounds(updatedRounds);
  };

  const updateMatch = (roundId: number, matchId: string, score1: number, score2: number) => {
    setRounds(
      rounds.map((r) => {
        if (r.id === roundId) {
          return {
            ...r,
            matches: r.matches.map((m) => {
              if (m.id === matchId) {
                let winnerId: string | undefined = undefined;
                if (score1 > score2) winnerId = m.player1Id;
                else if (score2 > score1) winnerId = m.player2Id;
                
                return { ...m, score1, score2, winnerId, isCompleted: true };
              }
              return m;
            }),
          };
        }
        return r;
      })
    );
  };

  const completeRound = () => {
    const round = rounds[currentRoundIndex];
    if (!round) return;

    // Update player stats based on matches in this round
    const updatedPlayers = [...players];
    round.matches.forEach((match) => {
      const p1 = updatedPlayers.find((p) => p.id === match.player1Id);
      const p2 = updatedPlayers.find((p) => p.id === match.player2Id);

      if (p1 && match.player2Id === "BYE") {
        p1.matchesPlayed += 1;
        p1.points += 3;
        p1.wins += 1;
        p1.boardPoints += match.score1;
      } else if (p1 && p2) {
        p1.matchesPlayed += 1;
        p2.matchesPlayed += 1;
        p1.boardPoints += match.score1;
        p2.boardPoints += match.score2;

        if (match.score1 > match.score2) {
          p1.points += 3;
          p1.wins += 1;
          p2.losses += 1;
        } else if (match.score2 > match.score1) {
          p2.points += 3;
          p2.wins += 1;
          p1.losses += 1;
        } else {
          p1.points += 1;
          p2.points += 1;
          p1.draws += 1;
          p2.draws += 1;
        }
      }
    });

    setPlayers(updatedPlayers);
    setRounds(
      rounds.map((r, idx) => (idx === currentRoundIndex ? { ...r, isCompleted: true } : r))
    );
  };

  const fetchAdvice = async () => {
    setIsGettingAdvice(true);
    const result = await getTeamAdvice(players);
    setAdvice(result);
    setIsGettingAdvice(false);
  };

  const resetTournament = () => {
    if (window.confirm("Are you sure you want to reset all data? This cannot be undone.")) {
      setPlayers([]);
      setRounds([]);
      setCurrentRoundIndex(0);
      setAdvice(null);
      localStorage.clear();
      setActiveTab("pool");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-slate-900/10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
          <div className="text-center lg:text-left">
            <motion.h1 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 flex items-center justify-center lg:justify-start gap-3"
            >
              <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              CARROM PRO
            </motion.h1>
            <p className="text-slate-500 mt-2 text-sm font-medium tracking-wide">Tournament Management & Analytics</p>
          </div>

          <nav className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm overflow-x-auto no-scrollbar">
            <div className="flex min-w-full sm:min-w-0">
              {[
                { id: "pool", icon: Users, label: "Participants" },
                { id: "tournament", icon: LayoutDashboard, label: "Matches" },
                { id: "leaderboard", icon: Trophy, label: "Ranking" },
                { id: "studio", icon: Sparkles, label: "Studio" },
                { id: "report", icon: FileText, label: "Report" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-semibold text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </nav>
        </header>

        <main>
          <AnimatePresence mode="wait">
            {activeTab === "pool" && (
              <motion.div
                key="pool"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                <div className="lg:col-span-2">
                  <PlayerPool
                    players={players}
                    onAddPlayer={addPlayer}
                    onRemovePlayer={removePlayer}
                    onUpdatePlayer={updatePlayer}
                    onToggleParticipation={toggleParticipation}
                    onViewHistory={(player) => setSelectedPlayerHistory(player)}
                  />
                </div>
                <div className="space-y-6">
                  <div className="bg-slate-900 text-white rounded-xl p-6 shadow-lg">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2 uppercase tracking-widest text-xs">
                      <BrainCircuit className="w-5 h-5 text-blue-400" />
                      AI Analysis
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-6">
                      Our intelligence engine analyzes performance data to recommend the optimal squad for competitive play.
                    </p>
                    <button
                      onClick={fetchAdvice}
                      disabled={players.length < 8 || isGettingAdvice}
                      className="w-full bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-50 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2"
                    >
                      {isGettingAdvice ? <Loader2 className="w-4 h-4 animate-spin" /> : <BrainCircuit className="w-4 h-4" />}
                      Run Analysis
                    </button>
                  </div>
                  {advice && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="card p-6 max-h-[400px] overflow-y-auto custom-scrollbar"
                    >
                      <h4 className="text-slate-900 font-bold mb-4 text-xs uppercase tracking-widest flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        Recommendations
                      </h4>
                      <div className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">{advice}</div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "tournament" && (
              <motion.div
                key="tournament"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
              >
                <TournamentManager
                  players={players}
                  rounds={rounds}
                  currentRoundIndex={currentRoundIndex}
                  onStartRound={startRound}
                  onUpdateMatch={updateMatch}
                  onCompleteRound={completeRound}
                  onPrevRound={() => setCurrentRoundIndex(Math.max(0, currentRoundIndex - 1))}
                  onNextRound={() => setCurrentRoundIndex(Math.min(rounds.length - 1, currentRoundIndex + 1))}
                  onAddCustomMatch={addCustomMatch}
                  onDeleteMatch={deleteMatch}
                  onUpdateBoard={updateBoardNumber}
                  onMoveMatchToRound={moveMatchToRound}
                  onAddByeMatch={addByeMatch}
                />
              </motion.div>
            )}

            {activeTab === "leaderboard" && (
              <motion.div
                key="leaderboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Leaderboard players={players} onViewHistory={(player) => setSelectedPlayerHistory(player)} />
              </motion.div>
            )}

            {activeTab === "studio" && (
              <motion.div
                key="studio"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
              >
                <ImageEditor />
              </motion.div>
            )}
            {activeTab === "report" && (
              <motion.div
                key="report"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
              >
                <Report players={players} rounds={rounds} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="mt-20 pt-8 border-t border-slate-200 text-center flex flex-col items-center gap-4">
          <div className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
            Carrom Pro &bull; Professional Tournament Management &bull; v2.1
          </div>
          <button
            onClick={resetTournament}
            className="text-rose-400 hover:text-rose-600 text-[10px] uppercase tracking-widest font-bold transition-colors"
          >
            Reset All Data
          </button>
        </footer>

        <AnimatePresence>
          {selectedPlayerHistory && (
            <PlayerHistory
              player={selectedPlayerHistory}
              rounds={rounds}
              players={players}
              onClose={() => setSelectedPlayerHistory(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
