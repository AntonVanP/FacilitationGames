import React, { useState } from 'react';
import { useSocket } from '../../context/SocketContext';
import { Timer } from '../../components/Timer';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Users,
  Send,
  MessageSquare,
  CheckCircle,
  Clock,
  Layers,
  ArrowRight,
  Shield,
  Coins,
  Radio,
  Vote,
} from 'lucide-react';

export const HostCockpit: React.FC = () => {
  const {
    room,
    nextPhase,
    prevPhase,
    toggleTimer,
    adjustTimer,
    broadcastAlert,
  } = useSocket();

  const [broadcastText, setBroadcastText] = useState('');
  const [activeTab, setActiveTab] = useState<'roster' | 'submissions' | 'trades'>('roster');

  if (!room) return null;

  const currentPhase = room.game.phases[room.currentPhaseIndex];
  const isLastPhase = room.currentPhaseIndex === room.game.phases.length - 1;
  const playersList = Object.values(room.players);

  // Submissions for current phase
  const currentSubmissions = room.submissions.filter(
    (s) => s.phaseId === currentPhase?.id
  );

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    broadcastAlert(broadcastText.trim());
    setBroadcastText('');
  };

  const getRole = (roleId?: string) => {
    if (!roleId) return null;
    return room.game.roles.find((r) => r.id === roleId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in duration-300">
      {/* Top Cockpit Header: Stepper & Master Timer */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Facilitator Cockpit
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Step {room.currentPhaseIndex + 1} of {room.game.phases.length}
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <span>{currentPhase?.title}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            {currentPhase?.subtitle}
          </p>
        </div>

        {/* Master Timer Controls */}
        <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 p-2.5 rounded-2xl">
          <Timer
            timer={room.timer}
            showControls={true}
            onToggle={toggleTimer}
            size="lg"
          />

          <div className="flex flex-col gap-1">
            <button
              onClick={() => adjustTimer(60)}
              className="text-[11px] font-bold px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Add 1 minute"
            >
              +1m
            </button>
            <button
              onClick={() => adjustTimer(-60)}
              className="text-[11px] font-bold px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Subtract 1 minute"
            >
              -1m
            </button>
          </div>
        </div>

        {/* Phase Navigation Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={prevPhase}
            disabled={room.currentPhaseIndex === 0}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Prev Step</span>
          </button>

          <button
            onClick={nextPhase}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-extrabold shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
          >
            <span>{isLastPhase ? 'Conclude to Debrief' : 'Next Step'}</span>
            {isLastPhase ? (
              <Sparkles className="w-4 h-4 text-amber-300" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Facilitator Private Guide & Broadcast Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Facilitator Step Guidance */}
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-500/20 rounded-3xl p-6 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Facilitator Stage Script & Observations</span>
          </div>

          <p className="text-sm text-indigo-100/90 leading-relaxed font-medium">
            {currentPhase?.hostInstructions}
          </p>

          <div className="pt-2 border-t border-indigo-500/10 flex items-center justify-between text-xs text-slate-400">
            <span>
              <strong>Attendee Screen Instruction:</strong> {currentPhase?.participantInstructions}
            </span>
          </div>
        </div>

        {/* Broadcast Alert Sender */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-2">
              <Radio className="w-4 h-4" />
              <span>Broadcast Announcement</span>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Flash a live notification ticker across all participants' screens.
            </p>
          </div>

          <form onSubmit={handleBroadcast} className="flex gap-2">
            <input
              type="text"
              value={broadcastText}
              onChange={(e) => setBroadcastText(e.target.value)}
              placeholder="e.g. 2 mins left! Finalize trades..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition-colors shadow-md shadow-amber-600/20"
              title="Send Alert"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Real-time Submissions & Roster Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('roster')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'roster'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800/60 text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Participant Personas ({playersList.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('submissions')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'submissions'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800/60 text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Live Responses ({currentSubmissions.length})</span>
            </button>

            {room.game.roles.some((r) => r.startingResources) && (
              <button
                onClick={() => setActiveTab('trades')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                  activeTab === 'trades'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white'
                }`}
              >
                <Coins className="w-3.5 h-3.5" />
                <span>Trade Activity ({room.trades.length})</span>
              </button>
            )}
          </div>

          <div className="text-xs text-slate-400">
            {currentPhase?.action.type !== 'none' ? (
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>
                  {currentSubmissions.length} of {playersList.length} submitted
                </span>
              </span>
            ) : (
              <span className="text-slate-500">Open verbal discussion phase</span>
            )}
          </div>
        </div>

        {/* TAB 1: ROSTER & PERSONAS */}
        {activeTab === 'roster' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {playersList.map((p) => {
              const role = getRole(p.roleId);
              const hasSubmitted = currentSubmissions.some((s) => s.playerId === p.id);

              return (
                <div
                  key={p.id}
                  className="bg-slate-950/70 border rounded-2xl p-4 flex flex-col justify-between shadow-inner"
                  style={{ borderColor: role ? `${role.color}40` : '#334155' }}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl shadow-inner">
                        {p.avatar}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white flex items-center gap-1.5">
                          <span>{p.name}</span>
                          <span
                            className={`w-2 h-2 rounded-full ${
                              p.isOnline ? 'bg-emerald-400' : 'bg-slate-600'
                            }`}
                            title={p.isOnline ? 'Online' : 'Offline'}
                          />
                        </div>
                        {role && (
                          <div
                            className="text-xs font-semibold flex items-center gap-1 mt-0.5"
                            style={{ color: role.color }}
                          >
                            <span>{role.badge}</span>
                            <span>{role.name}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {currentPhase?.action.type !== 'none' && (
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          hasSubmitted
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {hasSubmitted ? 'Submitted' : 'Pending'}
                      </span>
                    )}
                  </div>

                  {/* Player current resources */}
                  {p.currentResources && Object.keys(p.currentResources).length > 0 && (
                    <div className="flex gap-1.5 flex-wrap pt-2 border-t border-slate-800/80">
                      {Object.entries(p.currentResources).map(([res, count]) => (
                        <span
                          key={res}
                          className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300"
                        >
                          {res}: <strong className="text-indigo-300">{count}</strong>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: LIVE SUBMISSIONS */}
        {activeTab === 'submissions' && (
          <div className="space-y-4">
            {currentSubmissions.length === 0 ? (
              <div className="py-16 text-center text-slate-500 text-xs">
                No submissions received for this step yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentSubmissions.map((s) => {
                  const role = getRole(s.roleId);
                  return (
                    <div
                      key={s.id}
                      className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 shadow-inner"
                    >
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">
                            {s.playerName}
                          </span>
                          {role && (
                            <span
                              className="text-xs font-semibold px-2 py-0.5 rounded-md border"
                              style={{
                                borderColor: `${role.color}40`,
                                color: role.color,
                                backgroundColor: `${role.color}15`,
                              }}
                            >
                              {role.badge} {role.name}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(s.submittedAt).toLocaleTimeString([], {
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>

                      <div className="text-sm text-slate-200">
                        {typeof s.payload === 'object' && s.payload.text ? (
                          <p className="leading-relaxed whitespace-pre-wrap">
                            {s.payload.text}
                          </p>
                        ) : typeof s.payload === 'string' ? (
                          <p>{s.payload}</p>
                        ) : (
                          <pre className="text-xs font-mono text-indigo-300">
                            {JSON.stringify(s.payload, null, 2)}
                          </pre>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TRADES */}
        {activeTab === 'trades' && (
          <div className="space-y-3">
            {room.trades.length === 0 ? (
              <div className="py-16 text-center text-slate-500 text-xs">
                No trades proposed yet.
              </div>
            ) : (
              room.trades.map((t) => (
                <div
                  key={t.id}
                  className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white">{t.fromPlayerName}</span>
                    <span className="text-slate-500">offered</span>
                    <span className="font-mono text-amber-300">
                      {Object.entries(t.offeredResources)
                        .map(([r, c]) => `${c} ${r}`)
                        .join(', ')}
                    </span>
                    <span className="text-slate-500">to</span>
                    <span className="font-bold text-white">{t.toPlayerName}</span>
                    <span className="text-slate-500">for</span>
                    <span className="font-mono text-cyan-300">
                      {Object.entries(t.requestedResources)
                        .map(([r, c]) => `${c} ${r}`)
                        .join(', ')}
                    </span>
                  </div>

                  <span
                    className={`font-bold px-2.5 py-1 rounded-full uppercase text-[10px] ${
                      t.status === 'accepted'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : t.status === 'rejected'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
