import React, { useState } from 'react';
import { useSocket } from '../../context/SocketContext';
import { QRCodeModal } from '../../components/QRCodeModal';
import {
  Users,
  QrCode,
  Copy,
  Check,
  Play,
  Sparkles,
  Layers,
  Clock,
  AlertTriangle,
} from 'lucide-react';

export const HostLobby: React.FC = () => {
  const { room, startGame } = useSocket();
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);

  if (!room) return null;

  const playersList = Object.values(room.players);
  const playerCount = playersList.length;
  const isMinMet = playerCount >= room.game.minPlayers;

  const joinUrl = `${window.location.origin}/?code=${room.code}`;

  const copyLink = () => {
    navigator.clipboard.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartGame = async () => {
    if (playerCount === 0) {
      alert('At least 1 participant must join before starting.');
      return;
    }
    try {
      setStarting(true);
      await startGame();
    } catch (err: any) {
      alert('Failed to start game: ' + (err.message || 'Error'));
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      <QRCodeModal
        isOpen={showQR}
        onClose={() => setShowQR(false)}
        roomCode={room.code}
      />

      {/* Game Banner Header */}
      <div
        className={`rounded-3xl bg-gradient-to-r ${room.game.bannerColor} p-6 sm:p-8 text-white mb-8 shadow-2xl relative overflow-hidden`}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-black/30 backdrop-blur-md flex items-center justify-center text-3xl border border-white/20 shadow-inner">
              {room.game.icon}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full bg-white/20 border border-white/20">
                  {room.game.category}
                </span>
                <span className="text-xs font-semibold text-white/80">
                  Host Lobby
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black">{room.game.title}</h1>
              <p className="text-sm text-white/90 mt-1 max-w-xl">
                {room.game.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-black/30 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20">
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">
                Joined
              </div>
              <div className="text-2xl font-black font-mono">
                {playerCount}{' '}
                <span className="text-xs font-normal text-white/60">
                  / {room.game.maxPlayers}
                </span>
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center">
              <div className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">
                Duration
              </div>
              <div className="text-2xl font-black font-mono">
                ~{room.game.estimatedDurationMinutes}m
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Room Code & Invite Tools */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl text-center">
            <span className="text-xs uppercase font-bold tracking-widest text-slate-400">
              Session Access Code
            </span>
            <div className="my-3 text-5xl font-black tracking-widest font-mono text-indigo-400 bg-slate-950 border border-slate-800 rounded-2xl py-3 px-6 inline-block shadow-inner">
              {room.code}
            </div>

            <p className="text-xs text-slate-400 mb-5">
              Ask participants to visit this website on their phone or laptop and enter the code.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={copyLink}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setShowQR(true)}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors"
              >
                <QrCode className="w-4 h-4" />
                <span>Show QR Code</span>
              </button>
            </div>
          </div>

          {/* Activity Breakdown Overview */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-xs uppercase font-bold tracking-widest text-slate-400 mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Activity Structure</span>
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs py-1 border-b border-slate-800">
                <span className="text-slate-400">Available Roles:</span>
                <span className="font-semibold text-white">
                  {room.game.roles.length} Personas
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-slate-800">
                <span className="text-slate-400">Activity Steps:</span>
                <span className="font-semibold text-white">
                  {room.game.phases.length} Phases
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-400">Debrief Included:</span>
                <span className="font-semibold text-emerald-400">Yes (Questions & Takeaways)</span>
              </div>
            </div>

            {/* Roles preview chips */}
            <div className="mt-4 pt-3 border-t border-slate-800">
              <span className="text-[11px] text-slate-500 block mb-2 font-medium">
                Roles to be assigned:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {room.game.roles.map((r) => (
                  <span
                    key={r.id}
                    className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg border bg-slate-950/60"
                    style={{ borderColor: `${r.color}40`, color: r.color }}
                  >
                    <span>{r.badge}</span>
                    <span>{r.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Participant Roster & Launch Control */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between min-h-[460px]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Connected Participants ({playerCount})
                    </h2>
                    <p className="text-xs text-slate-400">
                      Players will appear here in real-time as they join.
                    </p>
                  </div>
                </div>

                {!isMinMet && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Recommended min: {room.game.minPlayers}</span>
                  </span>
                )}
              </div>

              {/* Roster Grid */}
              {playerCount === 0 ? (
                <div className="py-20 text-center">
                  <div className="w-16 h-16 rounded-3xl bg-slate-950 border border-slate-800 flex items-center justify-center text-3xl mx-auto mb-3 animate-pulse">
                    📱
                  </div>
                  <h4 className="text-base font-bold text-slate-300">
                    Waiting for players to join...
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Share the room code <strong className="text-indigo-400 font-mono">{room.code}</strong> or display the QR code on the room projector screen.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {playersList.map((p) => (
                    <div
                      key={p.id}
                      className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 flex items-center gap-3 animate-in zoom-in-95 duration-200"
                    >
                      <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl shadow-inner">
                        {p.avatar}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">
                          {p.name}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                          <span>Ready</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Launch Action Bar */}
            <div className="pt-6 border-t border-slate-800 mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-400">
                {playerCount === 0
                  ? 'Waiting for attendees...'
                  : `${playerCount} attendee(s) ready. Roles will be automatically assigned upon start.`}
              </div>

              <button
                onClick={handleStartGame}
                disabled={starting || playerCount === 0}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-sm transition-all shadow-xl shadow-emerald-600/25 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{starting ? 'Assigning Roles...' : 'Start Session & Assign Roles'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
