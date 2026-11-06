import React, { useState } from 'react';
import { useSocket } from '../../context/SocketContext';
import { Timer } from '../../components/Timer';
import { RoleCard } from '../../components/RoleCard';
import {
  Sparkles,
  Send,
  CheckCircle,
  Coins,
  ArrowRightLeft,
  ChevronDown,
  ChevronUp,
  Shield,
  MessageSquare,
  HelpCircle,
  Vote,
} from 'lucide-react';

export const ParticipantGameView: React.FC = () => {
  const {
    room,
    player,
    submitAction,
    proposeTrade,
    respondTrade,
  } = useSocket();

  const [textInput, setTextInput] = useState('');
  const [selectedDilemma, setSelectedDilemma] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showRoleDetails, setShowRoleDetails] = useState(false);

  // Trading form state
  const [targetPlayerId, setTargetPlayerId] = useState<string>('');
  const [tradeOfferRes, setTradeOfferRes] = useState<string>('');
  const [tradeOfferAmt, setTradeOfferAmt] = useState<number>(1);
  const [tradeReqRes, setTradeReqRes] = useState<string>('');
  const [tradeReqAmt, setTradeReqAmt] = useState<number>(1);

  if (!room || !player) return null;

  const currentPhase = room.game.phases[room.currentPhaseIndex];
  const assignedRole = room.game.roles.find((r) => r.id === player.roleId);

  // Find user's submission for current phase
  const mySubmission = room.submissions.find(
    (s) => s.playerId === player.id && s.phaseId === currentPhase?.id
  );

  // Filter peers (excluding self)
  const peerPlayers = Object.values(room.players).filter((p) => p.id !== player.id);

  // Incoming trades for this player
  const incomingTrades = room.trades.filter(
    (t) => t.toPlayerId === player.id && t.status === 'pending'
  );

  // Outgoing pending trades from this player
  const outgoingTrades = room.trades.filter(
    (t) => t.fromPlayerId === player.id && t.status === 'pending'
  );

  const handleSubmitText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;

    try {
      setSubmitting(true);
      await submitAction({ text: textInput.trim() });
    } catch (err: any) {
      alert('Failed to submit: ' + (err.message || 'Error'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitDilemma = async (option: string) => {
    try {
      setSelectedDilemma(option);
      await submitAction({ choice: option });
    } catch (err: any) {
      alert('Failed to submit choice: ' + (err.message || 'Error'));
    }
  };

  const handleSendTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPlayerId || !tradeOfferRes || !tradeReqRes) {
      alert('Please select a player and resources to trade.');
      return;
    }

    const targetPeer = room.players[targetPlayerId];
    if (!targetPeer) return;

    try {
      await proposeTrade({
        fromPlayerId: player.id,
        fromPlayerName: player.name,
        fromRoleId: player.roleId,
        toPlayerId: targetPeer.id,
        toPlayerName: targetPeer.name,
        toRoleId: targetPeer.roleId,
        offeredResources: { [tradeOfferRes]: Number(tradeOfferAmt) },
        requestedResources: { [tradeReqRes]: Number(tradeReqAmt) },
      });
      alert('Trade proposal sent to ' + targetPeer.name);
    } catch (err: any) {
      alert('Failed to propose trade: ' + (err.message || 'Error'));
    }
  };

  const handleTradeResponse = async (tradeId: string, accept: boolean) => {
    try {
      await respondTrade(tradeId, accept);
    } catch (err: any) {
      alert('Trade error: ' + (err.message || 'Error'));
    }
  };

  // ---------------- PARTICIPANT DEBRIEF VIEW ----------------
  if (room.status === 'debrief') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-6 sm:p-8 rounded-3xl text-white shadow-2xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl mx-auto mb-3 shadow-inner">
            🎓
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mb-1">
            Activity Complete: Debrief
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-lg mx-auto">
            {room.game.debrief.overview}
          </p>
        </div>

        {/* All Roles Revealed */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-rose-400" />
            <span>Peers & Their Secret Agendas Unmasked</span>
          </h3>

          <div className="space-y-3">
            {Object.values(room.players).map((p) => {
              const role = room.game.roles.find((r) => r.id === p.roleId);
              if (!role) return null;

              return (
                <div
                  key={p.id}
                  className="bg-slate-950/80 border rounded-2xl p-4 shadow-inner space-y-2"
                  style={{ borderColor: `${role.color}40` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{p.avatar}</span>
                      <span className="font-bold text-white text-sm">
                        {p.name} {p.id === player.id && '(You)'}
                      </span>
                    </div>
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-md border"
                      style={{
                        borderColor: `${role.color}50`,
                        color: role.color,
                        backgroundColor: `${role.color}15`,
                      }}
                    >
                      {role.badge} {role.name}
                    </span>
                  </div>

                  <p className="text-xs text-rose-200/90 bg-rose-950/20 p-2.5 rounded-xl border border-rose-500/20 leading-relaxed">
                    <strong>Secret Agenda:</strong> {role.secretBriefing}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reflection Prompts */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3 flex items-center gap-2">
            <HelpCircle className="w-4 h-4" />
            <span>Discussion Questions for the Room</span>
          </h3>
          <ul className="space-y-2">
            {room.game.debrief.reflectionQuestions.map((q, idx) => (
              <li
                key={idx}
                className="text-xs sm:text-sm text-slate-200 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 flex items-start gap-2.5"
              >
                <span className="text-amber-400 font-bold">•</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  // ---------------- PARTICIPANT ACTIVE PHASE VIEW ----------------
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 animate-in fade-in duration-300">
      {/* Top Phase Header with Synced Timer */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-400 block mb-0.5">
            Step {room.currentPhaseIndex + 1} of {room.game.phases.length}
          </span>
          <h2 className="text-lg font-bold text-white">{currentPhase?.title}</h2>
          <p className="text-xs text-slate-400">{currentPhase?.subtitle}</p>
        </div>

        <Timer timer={room.timer} size="md" />
      </div>

      {/* Role Card Drawer / Toggle */}
      {assignedRole && (
        <div className="space-y-2">
          <div
            onClick={() => setShowRoleDetails(!showRoleDetails)}
            className="cursor-pointer"
          >
            <RoleCard
              role={assignedRole}
              resources={player.currentResources}
              compact={!showRoleDetails}
            />
          </div>
          <div className="text-center">
            <button
              onClick={() => setShowRoleDetails(!showRoleDetails)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-colors"
            >
              <span>{showRoleDetails ? 'Collapse Details' : 'Expand Persona & Secret Briefing'}</span>
              {showRoleDetails ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Phase Instructions Box */}
      <div className="bg-indigo-950/30 border border-indigo-500/20 rounded-3xl p-5 shadow-xl">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Step Instructions</span>
        </div>
        <p className="text-sm text-indigo-100 leading-relaxed font-medium">
          {currentPhase?.participantInstructions}
        </p>

        {/* Role-Specific hint if available */}
        {assignedRole &&
          currentPhase?.roleSpecificInstructions?.[assignedRole.id] && (
            <div className="mt-3 p-3 bg-purple-950/30 border border-purple-500/30 rounded-xl text-xs text-purple-200 font-medium">
              💡 <strong>Role Tip:</strong>{' '}
              {currentPhase.roleSpecificInstructions[assignedRole.id]}
            </div>
          )}
      </div>

      {/* ---------------- INTERACTIVE ACTION WIDGETS ---------------- */}

      {/* 1. TEXT SUBMISSION ACTION */}
      {currentPhase?.action.type === 'text_submission' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              {currentPhase.action.prompt}
            </label>
            {mySubmission && (
              <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                <CheckCircle className="w-3 h-3" />
                <span>Submitted</span>
              </span>
            )}
          </div>

          <form onSubmit={handleSubmitText} className="space-y-3">
            <textarea
              rows={4}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={
                currentPhase.action.placeholder ||
                'Type your response matching your persona...'
              }
              className="w-full bg-slate-950 border border-slate-700 rounded-2xl p-4 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />

            <button
              type="submit"
              disabled={submitting || !textInput.trim()}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/30 active:scale-95"
            >
              <Send className="w-4 h-4" />
              <span>{mySubmission ? 'Update Submission' : 'Submit Note'}</span>
            </button>
          </form>

          {mySubmission && (
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs text-slate-400">
              <strong>Your current recorded submission:</strong>
              <p className="mt-1 text-slate-200 italic">
                "{mySubmission.payload?.text || mySubmission.payload}"
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2. DILEMMA CHOICE ACTION */}
      {currentPhase?.action.type === 'dilemma' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
            {currentPhase.action.prompt}
          </h3>

          <div className="space-y-2.5">
            {(currentPhase.action.options || [
              'Option A: Prioritize group survival',
              'Option B: Prioritize personal department quotas',
            ]).map((opt) => {
              const isSelected =
                selectedDilemma === opt || mySubmission?.payload?.choice === opt;

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSubmitDilemma(opt)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all text-sm font-semibold flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200 shadow-md'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span>{opt}</span>
                  {isSelected && <CheckCircle className="w-5 h-5 text-indigo-400" />}
                </button>
              );
            })}
          </div>

          {(selectedDilemma || mySubmission) && (
            <div className="text-center text-xs text-emerald-400 font-medium">
              ✓ Decision recorded. You can change your choice until the timer expires.
            </div>
          )}
        </div>
      )}

      {/* 3. RESOURCE TRADING ACTION */}
      {currentPhase?.action.type === 'resource_trade' && (
        <div className="space-y-6">
          {/* Incoming Proposals */}
          {incomingTrades.length > 0 && (
            <div className="bg-amber-950/30 border border-amber-500/40 rounded-3xl p-5 shadow-xl space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <ArrowRightLeft className="w-4 h-4" />
                <span>Incoming Trade Offers ({incomingTrades.length})</span>
              </h3>

              {incomingTrades.map((t) => (
                <div
                  key={t.id}
                  className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-white">{t.fromPlayerName}</span>{' '}
                    offers you{' '}
                    <strong className="text-emerald-400">
                      {Object.entries(t.offeredResources)
                        .map(([r, c]) => `${c} ${r}`)
                        .join(', ')}
                    </strong>{' '}
                    in exchange for{' '}
                    <strong className="text-amber-400">
                      {Object.entries(t.requestedResources)
                        .map(([r, c]) => `${c} ${r}`)
                        .join(', ')}
                    </strong>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleTradeResponse(t.id, true)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleTradeResponse(t.id, false)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 font-bold transition-colors"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Trade Proposal Creator */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-indigo-400" />
              <span>Propose a Trade</span>
            </h3>

            <form onSubmit={handleSendTrade} className="space-y-4">
              {/* Target peer */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Choose Workshop Peer:
                </label>
                <select
                  value={targetPlayerId}
                  onChange={(e) => setTargetPlayerId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                >
                  <option value="">-- Select a player --</option>
                  {peerPlayers.map((p) => {
                    const peerRole = room.game.roles.find((r) => r.id === p.roleId);
                    return (
                      <option key={p.id} value={p.id}>
                        {p.name} {peerRole ? `(${peerRole.name})` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Offer & Request row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-rose-400 mb-1">
                    You Give:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={tradeOfferAmt}
                      onChange={(e) => setTradeOfferAmt(Number(e.target.value))}
                      className="w-16 bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-center text-xs text-white"
                    />
                    <select
                      value={tradeOfferRes}
                      onChange={(e) => setTradeOfferRes(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white"
                    >
                      <option value="">Token</option>
                      {currentPhase.action.tradeableResources?.map((res) => (
                        <option key={res} value={res}>
                          {res}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
                    You Want:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={tradeReqAmt}
                      onChange={(e) => setTradeReqAmt(Number(e.target.value))}
                      className="w-16 bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-center text-xs text-white"
                    />
                    <select
                      value={tradeReqRes}
                      onChange={(e) => setTradeReqRes(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-white"
                    >
                      <option value="">Token</option>
                      {currentPhase.action.tradeableResources?.map((res) => (
                        <option key={res} value={res}>
                          {res}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors shadow-md shadow-indigo-600/20"
              >
                Send Trade Offer
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. OPEN VERBAL DISCUSSION PHASE */}
      {currentPhase?.action.type === 'none' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-2xl mx-auto mb-3">
            🗣️
          </div>
          <h4 className="text-sm font-bold text-white mb-1">
            Verbal Collaboration in Progress
          </h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Discuss openly with your team or breakout group. Embody your persona's principles throughout the conversation.
          </p>
        </div>
      )}
    </div>
  );
};
