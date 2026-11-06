import React, { useState } from 'react';
import { Role } from '../types';
import { Shield, Eye, EyeOff, Target, Coins } from 'lucide-react';

interface RoleCardProps {
  role: Role;
  resources?: Record<string, number>;
  compact?: boolean;
}

export const RoleCard: React.FC<RoleCardProps> = ({
  role,
  resources,
  compact = false,
}) => {
  const [revealSecret, setRevealSecret] = useState(true);

  if (compact) {
    return (
      <div
        className="flex items-center gap-3 p-3 rounded-2xl border bg-slate-900/60 backdrop-blur-sm"
        style={{ borderColor: `${role.color}40` }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-md"
          style={{ backgroundColor: `${role.color}20`, borderColor: role.color }}
        >
          {role.badge}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs uppercase font-bold tracking-wider text-slate-400">
            Your Role
          </div>
          <div className="text-sm font-bold text-white truncate" style={{ color: role.color }}>
            {role.name}
          </div>
        </div>
        {resources && Object.keys(resources).length > 0 && (
          <div className="flex gap-1.5 flex-wrap justify-end">
            {Object.entries(resources).map(([res, count]) => (
              <span
                key={res}
                className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200"
              >
                {res}: <strong className="text-indigo-400">{count}</strong>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="rounded-3xl border p-5 sm:p-6 bg-slate-900/80 backdrop-blur-md shadow-xl transition-all relative overflow-hidden"
      style={{ borderColor: `${role.color}50` }}
    >
      {/* Top role header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3.5">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg border"
            style={{
              backgroundColor: `${role.color}25`,
              borderColor: `${role.color}80`,
            }}
          >
            {role.badge}
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Assigned Persona
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white" style={{ color: role.color }}>
              {role.name}
            </h3>
          </div>
        </div>

        <button
          onClick={() => setRevealSecret(!revealSecret)}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
        >
          {revealSecret ? (
            <>
              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
              <span>Hide Secret</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span>Show Secret</span>
            </>
          )}
        </button>
      </div>

      {/* Public description */}
      <p className="text-sm text-slate-300 mb-4 bg-slate-950/40 p-3 rounded-xl border border-slate-800/80">
        {role.publicDescription}
      </p>

      {/* Secret Briefing Box */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-400 mb-1.5">
          <Shield className="w-3.5 h-3.5" />
          <span>Confidential Briefing & Agenda (Only for you)</span>
        </div>
        {revealSecret ? (
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-950/30 to-purple-950/30 border border-rose-500/30 text-sm text-rose-100/90 leading-relaxed font-medium">
            {role.secretBriefing}
          </div>
        ) : (
          <div
            onClick={() => setRevealSecret(true)}
            className="p-3.5 rounded-2xl bg-slate-950/80 border border-dashed border-slate-700 text-xs text-slate-400 text-center cursor-pointer hover:border-slate-500 transition-colors"
          >
            🔒 Secret briefing is hidden to prevent shoulder-surfing. Click to reveal.
          </div>
        )}
      </div>

      {/* Objectives */}
      {role.objectives && role.objectives.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-2">
            <Target className="w-3.5 h-3.5" />
            <span>Role Objectives</span>
          </div>
          <ul className="space-y-1.5">
            {role.objectives.map((obj, i) => (
              <li
                key={i}
                className="text-xs sm:text-sm text-slate-200 flex items-start gap-2 bg-slate-950/40 px-3 py-2 rounded-xl border border-slate-800/60"
              >
                <span className="text-indigo-400 font-bold">•</span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Resources Inventory */}
      {resources && Object.keys(resources).length > 0 && (
        <div className="pt-2 border-t border-slate-800/80">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
            <Coins className="w-3.5 h-3.5" />
            <span>Current Inventory Tokens</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Object.entries(resources).map(([res, count]) => (
              <div
                key={res}
                className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 text-center shadow-inner"
              >
                <div className="text-xs text-slate-400 font-medium">{res}</div>
                <div className="text-xl font-extrabold font-mono text-amber-300 mt-0.5">
                  {count}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
