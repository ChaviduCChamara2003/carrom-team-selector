import React, { useState } from "react";
import { Player } from "../types";
import { UserPlus, Trash2, User } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PlayerPoolProps {
  players: Player[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onUpdatePlayer: (id: string, name: string) => void;
  onToggleParticipation: (id: string) => void;
  onViewHistory: (player: Player) => void;
}

export const PlayerPool: React.FC<PlayerPoolProps> = ({ players, onAddPlayer, onRemovePlayer, onUpdatePlayer, onToggleParticipation, onViewHistory }) => {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onAddPlayer(newName.trim());
      setNewName("");
    }
  };

  const handleEditSubmit = (id: string) => {
    if (editName.trim()) {
      onUpdatePlayer(id, editName.trim());
      setEditingId(null);
    }
  };

  return (
    <div className="card p-4 sm:p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-slate-900">
        <User className="w-6 h-6 text-slate-400" />
        Participant Pool
      </h2>

      <form onSubmit={handleSubmit} className="mb-8 flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Enter participant name..."
          className="input-field flex-1"
        />
        <button
          type="submit"
          className="btn-primary shrink-0"
        >
          <UserPlus className="w-5 h-5" />
          Add
        </button>
      </form>

      <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {players.map((player) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`group flex items-center justify-between p-3 rounded-lg border transition-all ${
                player.isParticipating ? "bg-white border-slate-200" : "bg-slate-50 border-slate-100 opacity-60"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  onClick={() => onToggleParticipation(player.id)}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold shrink-0 transition-transform active:scale-95 ${
                    player.isParticipating ? "bg-slate-900" : "bg-slate-300"
                  }`}
                >
                  {player.name.charAt(0).toUpperCase()}
                </button>
                <div className="min-w-0 flex-1">
                  {editingId === player.id ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 text-sm w-full focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                        autoFocus
                        onKeyDown={(e) => e.key === "Enter" && handleEditSubmit(player.id)}
                      />
                      <button onClick={() => handleEditSubmit(player.id)} className="text-slate-900 text-xs font-bold uppercase tracking-wider">Save</button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div 
                        className="text-slate-900 font-semibold truncate cursor-pointer hover:underline transition-colors"
                        onClick={() => onViewHistory(player)}
                      >
                        {player.name}
                      </div>
                      <button 
                        onClick={() => { setEditingId(player.id); setEditName(player.name); }}
                        className="text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        <span className="text-[10px] font-bold uppercase tracking-wider">Edit</span>
                      </button>
                    </div>
                  )}
                  <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    {player.isParticipating ? "Active" : "Inactive"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleParticipation(player.id)}
                  className={`p-1.5 rounded-md transition-all ${
                    player.isParticipating ? "text-emerald-600 bg-emerald-50" : "text-slate-400 bg-slate-100"
                  }`}
                >
                  <div className={`w-3.5 h-3.5 rounded-full border-2 ${player.isParticipating ? "bg-emerald-600 border-emerald-600" : "border-slate-400"}`} />
                </button>
                <button
                  onClick={() => onRemovePlayer(player.id)}
                  className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {players.length === 0 && (
          <p className="text-slate-400 text-center py-8 italic text-sm">No participants registered.</p>
        )}
      </div>
    </div>
  );
};
