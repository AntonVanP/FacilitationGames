import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import {
  Sparkles,
  Play,
  Users,
  Wrench,
  ArrowRight,
  ShieldCheck,
  Clock,
  Layers,
  GraduationCap,
} from 'lucide-react';

interface HomePageProps {
  onHostNewSession: () => void;
  onOpenStudio: () => void;
  onJoined: () => void;
}

const AVATARS = ['🧑‍💼', '👩‍💻', '👨‍🚀', '👩‍🔬', '🧙‍♂️', '🥷', '🦁', '🦉', '🚀', '⚡', '🌟', '🎯'];

export const HomePage: React.FC<HomePageProps> = ({
  onHostNewSession,
  onOpenStudio,
  onJoined,
}) => {
  const { joinRoom } = useSocket();
  const [code, setCode] = useState(
    new URLSearchParams(window.location.search).get('code') || ''
  );
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Please enter a 6-character room code.');
      return;
    }
    if (!name.trim()) {
      setError('Please enter your nickname or name.');
      return;
    }

    try {
      setJoining(true);
      setError(null);
      await joinRoom(code.trim().toUpperCase(), name.trim(), avatar, false);
      onJoined();
    } catch (err: any) {
      setError(err.message || 'Failed to join room');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 animate-in fade-in duration-300">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive Workshop Facilitation Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-none mb-6">
          Structured Activities,{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">
            Unforgettable Learning.
          </span>
        </h1>

        <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
          Engage workshop attendees with secret role-playing, dynamic time-pressured phases, and deep reflection debriefs. Perfect for team offsites, leadership retreats, and agile trainings.
        </p>

        {/* Primary CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onHostNewSession}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base transition-all shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-[1.02] active:scale-95"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Host a Workshop Game</span>
          </button>

          <button
            onClick={onOpenStudio}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-base transition-all hover:scale-[1.02] active:scale-95"
          >
            <Wrench className="w-5 h-5 text-indigo-400" />
            <span>Game Builder Studio</span>
          </button>
        </div>
      </div>

      {/* Participant Quick Join Card */}
      <div className="max-w-md mx-auto bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative mb-16 backdrop-blur-md">
        <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Join Active Session</h2>
            <p className="text-xs text-slate-400">
              Got a code from your facilitator? Enter below:
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              6-Letter Room Code
            </label>
            <input
              type="text"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. WORK49"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-center text-xl font-mono font-bold tracking-widest text-indigo-400 focus:outline-none focus:border-indigo-500 uppercase transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Your Name / Nickname
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sarah Connor"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Choose an Avatar
            </label>
            <div className="grid grid-cols-6 gap-2">
              {AVATARS.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setAvatar(av)}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all ${
                    avatar === av
                      ? 'bg-indigo-600 border-indigo-400 scale-110 shadow-md'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={joining}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/30 active:scale-95 disabled:opacity-50"
          >
            <span>{joining ? 'Connecting to Room...' : 'Join Game Now'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-6 border-t border-slate-800/80">
        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-3">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">Secret Personas</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Every participant gets an assigned role with secret briefings, private goals, and hidden constraints.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">Synchronized Pacing</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            The facilitator controls countdown timers and advances through structured phases with one click.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">Dynamic Interaction</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Negotiate bilateral trades, submit perspectives, dot-vote on ideas, and solve dilemma crises in real-time.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-3">
            <GraduationCap className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-white mb-1">Guided Debrief</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Reveal hidden motivations, project team outcomes, and lead high-impact reflection discussions.
          </p>
        </div>
      </div>
    </div>
  );
};
