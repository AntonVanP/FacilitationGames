import React from 'react';
import { RoomTimer } from '../types';
import { Clock, Play, Pause } from 'lucide-react';

interface TimerProps {
  timer: RoomTimer;
  showControls?: boolean;
  onToggle?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export const Timer: React.FC<TimerProps> = ({
  timer,
  showControls = false,
  onToggle,
  size = 'md',
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isUrgent = timer.remaining <= 30 && timer.remaining > 0;
  const isExpired = timer.remaining === 0;

  const colorClass = isExpired
    ? 'text-slate-500 bg-slate-800/60 border-slate-700'
    : isUrgent
    ? 'text-rose-400 bg-rose-500/10 border-rose-500/40 animate-pulse'
    : timer.remaining <= 60
    ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
    : 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';

  const sizeClasses = {
    sm: 'text-sm px-2.5 py-1 gap-1.5',
    md: 'text-lg px-4 py-2 gap-2.5',
    lg: 'text-3xl px-6 py-3 gap-3',
  };

  return (
    <div
      className={`inline-flex items-center rounded-xl font-mono font-bold border transition-all ${colorClass} ${sizeClasses[size]}`}
    >
      <Clock className={size === 'lg' ? 'w-6 h-6' : size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      <span>{formatTime(timer.remaining)}</span>

      {showControls && onToggle && (
        <button
          onClick={onToggle}
          className="ml-1 p-1 hover:bg-white/10 rounded-lg transition-colors"
          title={timer.isRunning ? 'Pause Timer' : 'Resume Timer'}
        >
          {timer.isRunning ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 fill-current" />
          )}
        </button>
      )}

      {!timer.isRunning && timer.remaining > 0 && (
        <span className="text-[10px] uppercase font-sans font-semibold tracking-wider text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
          Paused
        </span>
      )}
    </div>
  );
};
