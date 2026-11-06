import React, { useEffect, useState } from 'react';
import { useSocket } from '../../context/SocketContext';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  RotateCcw,
  Maximize2,
  Minimize2,
  Users,
  Shield,
  HelpCircle,
  CheckCircle,
  Lightbulb,
} from 'lucide-react';

export const HostDebrief: React.FC = () => {
  const { room, restartGame } = useSocket();
  const [projectorMode, setProjectorMode] = useState(false);
  const [checkedQuestions, setCheckedQuestions] = useState<Record<number, boolean>>({});

  useEffect(() => {
    // Launch celebratory confetti burst
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  }, []);

  if (!room) return null;

  const debrief = room.game.debrief;
  const playersList = Object.values(room.players);

  const getRole = (roleId?: string) => {
    if (!roleId) return null;
    return room.game.roles.find((r) => r.id === roleId);
  };

  const toggleQuestion = (idx: number) => {
    setCheckedQuestions((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <div
      className={`mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-all animate-in fade-in duration-300 ${
        projectorMode
          ? 'max-w-full min-h-screen bg-slate-950 p-10 fixed inset-0 z-50 overflow-y-auto'
          : 'max-w-6xl'
      }`}
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Activity Debrief & Synthesis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            {room.game.title} - Session Outcomes
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Unpack the dynamics, reveal confidential agendas, and draw core principles for the workshop.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setProjectorMode(!projectorMode)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-colors"
          >
            {projectorMode ? (
              <>
                <Minimize2 className="w-4 h-4" />
                <span>Exit Projector Mode</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4" />
                <span>Projector Mode</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              if (window.confirm('Reset this room and return to the lobby?')) {
                restartGame();
              }
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md shadow-indigo-600/20 active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again / Return to Lobby</span>
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {/* Debrief Overview Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-2">
            Debrief Framing
          </h2>
          <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-medium">
            {debrief.overview}
          </p>
        </div>

        {/* The Big Reveal: Role & Secrets Matrix */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-rose-400" />
              <h2 className="text-xl font-bold text-white">
                The Big Reveal: Secret Agendas Unmasked
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              {playersList.length} participants revealed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {playersList.map((p) => {
              const role = getRole(p.roleId);
              if (!role) return null;

              return (
                <div
                  key={p.id}
                  className="bg-slate-950/80 border rounded-2xl p-5 shadow-inner space-y-3"
                  style={{ borderColor: `${role.color}50` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-xl">
                        {p.avatar}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{p.name}</div>
                        <div
                          className="text-xs font-bold flex items-center gap-1"
                          style={{ color: role.color }}
                        >
                          <span>{role.badge}</span>
                          <span>{role.name}</span>
                        </div>
                      </div>
                    </div>

                    {p.currentResources && Object.keys(p.currentResources).length > 0 && (
                      <div className="flex gap-1 flex-wrap justify-end">
                        {Object.entries(p.currentResources).map(([res, count]) => (
                          <span
                            key={res}
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800"
                          >
                            {res}: <strong>{count}</strong>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-rose-950/20 border border-rose-500/20 p-3 rounded-xl text-xs text-rose-200 leading-relaxed font-medium">
                    <strong className="text-rose-400 uppercase tracking-wider text-[10px] block mb-1">
                      Secret Agenda:
                    </strong>
                    {role.secretBriefing}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Guided Discussion Questions */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-bold text-white">
              Facilitator Discussion Prompts
            </h2>
          </div>
          <p className="text-xs text-slate-400 mb-6">
            Click questions as you discuss them with the room.
          </p>

          <div className="space-y-3">
            {debrief.reflectionQuestions.map((q, idx) => (
              <div
                key={idx}
                onClick={() => toggleQuestion(idx)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3.5 ${
                  checkedQuestions[idx]
                    ? 'bg-emerald-950/20 border-emerald-500/40 opacity-70'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs mt-0.5 ${
                    checkedQuestions[idx]
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {checkedQuestions[idx] ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                </div>
                <div
                  className={`text-sm sm:text-base font-semibold leading-relaxed ${
                    checkedQuestions[idx]
                      ? 'text-slate-400 line-through'
                      : 'text-slate-100'
                  }`}
                >
                  {q}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key Takeaways */}
        <div className="bg-gradient-to-br from-indigo-950/50 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-amber-300" />
            <h2 className="text-xl font-bold text-white">
              Core Takeaways for the Organization
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {debrief.keyTakeaways.map((takeaway, idx) => (
              <div
                key={idx}
                className="bg-slate-950/60 border border-indigo-500/20 rounded-2xl p-4 flex items-start gap-3 text-sm text-indigo-100 font-medium leading-relaxed"
              >
                <span className="w-6 h-6 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center text-xs font-bold shrink-0">
                  ✓
                </span>
                <span>{takeaway}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
