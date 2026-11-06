import React from 'react';
import { useSocket } from '../context/SocketContext';
import { Sparkles, Gamepad2, Wrench, LogOut, Radio } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView }) => {
  const { isConnected, room, isHost, player, leaveRoom } = useSocket();

  return (
    <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-slate-400">
              FacilitatePlay
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
              Workshop Edition
            </span>
          </div>
        </div>

        {/* Navigation links & Session status */}
        <div className="flex items-center gap-3">
          {/* Active room indicator */}
          {room && (
            <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-full text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-slate-400">Room:</span>
              <span className="font-mono font-bold text-indigo-300">{room.code}</span>
              {isHost ? (
                <span className="bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase">
                  Host
                </span>
              ) : (
                <span className="text-slate-300 font-medium">{player?.name}</span>
              )}
            </div>
          )}

          {/* Quick Nav */}
          <button
            onClick={() => setCurrentView('studio')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === 'studio'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span className="hidden md:inline">Game Studio</span>
          </button>

          {/* Active Session View toggle */}
          {room && (
            <button
              onClick={() => setCurrentView(isHost ? 'host' : 'player')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'host' || currentView === 'player'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Session</span>
            </button>
          )}

          {/* Connection status indicator */}
          <div
            className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-mono"
            title={isConnected ? 'Connected to server' : 'Reconnecting...'}
          >
            <Radio
              className={`w-3.5 h-3.5 ${
                isConnected ? 'text-emerald-400' : 'text-rose-400 animate-pulse'
              }`}
            />
          </div>

          {/* Exit room button */}
          {room && (
            <button
              onClick={() => {
                if (window.confirm('Leave current workshop session?')) {
                  leaveRoom();
                  setCurrentView('home');
                }
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Leave Room"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
