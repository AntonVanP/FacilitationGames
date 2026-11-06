import React from 'react';
import { useSocket } from '../../context/SocketContext';
import { Users, Clock, Sparkles } from 'lucide-react';

export const ParticipantLobby: React.FC = () => {
  const { room, player } = useSocket();

  if (!room || !player) return null;

  const playersList = Object.values(room.players);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 animate-in fade-in duration-300">
      {/* Player Profile Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center shadow-2xl mb-6 relative overflow-hidden">
        <div className="w-20 h-20 rounded-3xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-4xl mx-auto mb-3 shadow-inner">
          {player.avatar}
        </div>
        <h2 className="text-xl font-bold text-white mb-0.5">{player.name}</h2>
        <div className="text-xs text-indigo-400 font-mono font-medium">
          Connected to Room: <strong className="font-bold">{room.code}</strong>
        </div>

        <div className="mt-6 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
          <div className="flex items-center justify-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            <span>Waiting for Facilitator</span>
          </div>
          <p className="text-xs text-slate-400">
            The session host will assign secret roles and start the first activity phase shortly. Keep this screen open!
          </p>
        </div>
      </div>

      {/* Game Card Preview */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl mb-6">
        <div className="flex items-center gap-3.5 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-2xl flex items-center justify-center border border-indigo-500/30">
            {room.game.icon}
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-400">
              Selected Activity
            </span>
            <h3 className="text-lg font-bold text-white">{room.game.title}</h3>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          {room.game.description}
        </p>

        <div className="flex items-center gap-4 text-xs text-slate-400 border-t border-slate-800 pt-3">
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-400" />
            {room.game.roles.length} Personas
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            ~{room.game.estimatedDurationMinutes} mins
          </span>
        </div>
      </div>

      {/* Roster of Joined Peers */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-400" />
          <span>Workshop Peers Joined ({playersList.length})</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {playersList.map((p) => (
            <div
              key={p.id}
              className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs font-medium ${
                p.id === player.id
                  ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300'
              }`}
            >
              <span className="text-base">{p.avatar}</span>
              <span className="truncate">{p.name} {p.id === player.id && '(You)'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
