import React, { useState } from 'react';
import {
  GameDefinition,
  Role,
  Phase,
  ActionType,
  GameCategory,
} from '../../types';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Users,
  Layers,
  HelpCircle,
  Clock,
  Shield,
  Coins,
  CheckCircle,
} from 'lucide-react';

interface GameEditorProps {
  initialGame: GameDefinition | null;
  onSaveSuccess: () => void;
  onCancel: () => void;
}

const CATEGORIES: GameCategory[] = [
  'Negotiation',
  'Creativity',
  'Agile & Teamwork',
  'Communication',
  'Leadership',
  'Icebreaker',
];

const BANNER_GRADIENTS = [
  { label: 'Sunset Crimson', value: 'from-amber-600 via-rose-600 to-purple-800' },
  { label: 'Deep Ocean', value: 'from-cyan-600 via-indigo-600 to-blue-900' },
  { label: 'Emerald Forest', value: 'from-emerald-600 via-teal-600 to-slate-900' },
  { label: 'Royal Violet', value: 'from-purple-600 via-fuchsia-600 to-slate-900' },
  { label: 'Solar Flare', value: 'from-yellow-500 via-orange-600 to-red-700' },
  { label: 'Midnight Steel', value: 'from-slate-700 via-slate-800 to-slate-950' },
];

const EMOJI_OPTIONS = ['🚀', '🎩', '🌉', '🏆', '🎯', '🧩', '💡', '🤖', '👑', '🔥', '🛡️', '⚖️'];

export const GameEditor: React.FC<GameEditorProps> = ({
  initialGame,
  onSaveSuccess,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [saving, setSaving] = useState(false);

  // Form State
  const [id] = useState<string>(
    initialGame?.id || `custom-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
  );
  const [title, setTitle] = useState(initialGame?.title || '');
  const [tagline, setTagline] = useState(initialGame?.tagline || '');
  const [description, setDescription] = useState(initialGame?.description || '');
  const [category, setCategory] = useState<GameCategory>(
    initialGame?.category || 'Agile & Teamwork'
  );
  const [minPlayers, setMinPlayers] = useState(initialGame?.minPlayers || 3);
  const [maxPlayers, setMaxPlayers] = useState(initialGame?.maxPlayers || 18);
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState(
    initialGame?.estimatedDurationMinutes || 25
  );
  const [bannerColor, setBannerColor] = useState(
    initialGame?.bannerColor || BANNER_GRADIENTS[0].value
  );
  const [icon, setIcon] = useState(initialGame?.icon || '🎯');

  // Roles State
  const [roles, setRoles] = useState<Role[]>(
    initialGame?.roles || [
      {
        id: 'role-1',
        name: 'The Lead Strategist',
        badge: '👑',
        color: '#6366f1',
        publicDescription: 'Coordinates the overall team response.',
        secretBriefing: 'Keep the team united; do not let radical proposals pass without consensus.',
        objectives: ['Reach unanimous consensus before time expires.'],
      },
      {
        id: 'role-2',
        name: 'The Devil’s Advocate',
        badge: '🛡️',
        color: '#f43f5e',
        publicDescription: 'Ensures vulnerabilities and risks are confronted.',
        secretBriefing: 'Find at least 2 fatal flaws in any proposed plan and challenge assumptions.',
        objectives: ['Ensure risk mitigations are explicitly agreed upon.'],
      },
    ]
  );

  // Phases State
  const [phases, setPhases] = useState<Phase[]>(
    initialGame?.phases || [
      {
        id: 'phase-1',
        title: 'Step 1: Briefing & Alignment',
        subtitle: 'Review secret briefing and form your opening strategy.',
        durationSeconds: 120,
        hostInstructions: 'Explain the mission context and invite everyone to inspect their secret cards.',
        participantInstructions: 'Examine your secret instructions and prepare your initial stance.',
        action: { type: 'none', prompt: 'Review your role card.' },
      },
      {
        id: 'phase-2',
        title: 'Step 2: Ideation & Deliberation',
        subtitle: 'Submit perspectives and debate options.',
        durationSeconds: 240,
        hostInstructions: 'Open discussion. Ensure all participants contribute through their assigned role lens.',
        participantInstructions: 'Submit your perspective note matching your role agenda.',
        action: {
          type: 'text_submission',
          prompt: 'Enter your proposal or observation:',
          placeholder: 'Type your point here...',
        },
      },
    ]
  );

  // Debrief State
  const [debriefOverview, setDebriefOverview] = useState(
    initialGame?.debrief?.overview ||
      'This activity helps teams examine hidden incentives, peer communication, and cross-functional alignment.'
  );
  const [reflectionQuestions, setReflectionQuestions] = useState<string[]>(
    initialGame?.debrief?.reflectionQuestions || [
      'What was the hardest part about fulfilling your secret goal while collaborating?',
      'How did trust and communication evolve during the exercise?',
      'How does this simulation relate to our day-to-day work challenges?',
    ]
  );
  const [keyTakeaways, setKeyTakeaways] = useState<string[]>(
    initialGame?.debrief?.keyTakeaways || [
      'Alignment on shared goals prevents defensive silo behaviors.',
      'Hidden agendas cause friction unless psychological safety is cultivated.',
    ]
  );
  const [facilitatorTips, setFacilitatorTips] = useState<string[]>(
    initialGame?.debrief?.facilitatorTips || [
      'Ask the quietest role to share what was on their secret card first.',
      'Bridge the game insights to actual organizational initiatives.',
    ]
  );

  // Helper functions for roles
  const addRole = () => {
    const newRole: Role = {
      id: `role-${Date.now()}`,
      name: `New Persona ${roles.length + 1}`,
      badge: '🧑‍💼',
      color: '#3b82f6',
      publicDescription: 'Public role description visible to other participants.',
      secretBriefing: 'Confidential instructions and hidden objectives known only to this player.',
      objectives: ['Complete role primary objective.'],
    };
    setRoles([...roles, newRole]);
  };

  const updateRole = (index: number, updated: Partial<Role>) => {
    const next = [...roles];
    next[index] = { ...next[index], ...updated };
    setRoles(next);
  };

  const removeRole = (index: number) => {
    if (roles.length <= 1) {
      alert('You must have at least one role.');
      return;
    }
    setRoles(roles.filter((_, i) => i !== index));
  };

  // Helper functions for phases
  const addPhase = () => {
    const newPhase: Phase = {
      id: `phase-${Date.now()}`,
      title: `Step ${phases.length + 1}: Action Phase`,
      subtitle: 'Describe the phase goal in one sentence.',
      durationSeconds: 180,
      hostInstructions: 'Facilitator instructions for pacing and directing the room.',
      participantInstructions: 'Instructions displayed on participant screens.',
      action: {
        type: 'text_submission',
        prompt: 'Enter your response:',
      },
    };
    setPhases([...phases, newPhase]);
  };

  const updatePhase = (index: number, updated: Partial<Phase>) => {
    const next = [...phases];
    next[index] = { ...next[index], ...updated };
    setPhases(next);
  };

  const removePhase = (index: number) => {
    if (phases.length <= 1) {
      alert('You must have at least one phase.');
      return;
    }
    setPhases(phases.filter((_, i) => i !== index));
  };

  const movePhase = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === phases.length - 1)
    ) {
      return;
    }
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const next = [...phases];
    const temp = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = temp;
    setPhases(next);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert('Please provide a Game Title in Step 1.');
      setCurrentStep(1);
      return;
    }
    if (roles.length < 2) {
      alert('Please define at least 2 roles in Step 2.');
      setCurrentStep(2);
      return;
    }
    if (phases.length < 1) {
      alert('Please define at least 1 phase in Step 3.');
      setCurrentStep(3);
      return;
    }

    const gamePayload: GameDefinition = {
      id,
      title: title.trim(),
      tagline: tagline.trim() || 'Custom Workshop Activity',
      description: description.trim(),
      category,
      minPlayers: Number(minPlayers) || 2,
      maxPlayers: Number(maxPlayers) || 20,
      estimatedDurationMinutes: Number(estimatedDurationMinutes) || 20,
      bannerColor,
      icon,
      isCustom: true,
      roles,
      phases,
      debrief: {
        overview: debriefOverview,
        reflectionQuestions,
        keyTakeaways,
        facilitatorTips,
      },
    };

    try {
      setSaving(true);
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gamePayload),
      });

      if (res.ok) {
        onSaveSuccess();
      } else {
        const err = await res.json();
        alert('Failed to save game: ' + (err.error || 'Server error'));
      }
    } catch (err) {
      alert('Network error while saving game');
    } finally {
      setSaving(false);
    }
  };

  const steps = [
    { num: 1, label: 'Game Essentials', icon: Sparkles },
    { num: 2, label: 'Role Designer', icon: Users },
    { num: 3, label: 'Phase Sequencer', icon: Layers },
    { num: 4, label: 'Debrief & Learning', icon: HelpCircle },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      {/* Top action bar */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Library</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/25 active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save & Publish Activity'}</span>
          </button>
        </div>
      </div>

      {/* Visual Stepper */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 mb-8 shadow-xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {steps.map((s) => {
            const Icon = s.icon;
            const isActive = currentStep === s.num;
            const isCompleted = currentStep > s.num;

            return (
              <button
                key={s.num}
                onClick={() => setCurrentStep(s.num)}
                className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                  isActive
                    ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300'
                    : isCompleted
                    ? 'bg-slate-800/40 border-emerald-500/30 text-slate-300'
                    : 'bg-slate-950/40 border-slate-800 text-slate-500 hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle className="w-5 h-5" /> : s.num}
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold tracking-wider opacity-70">
                    Step {s.num}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold truncate">
                    {s.label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: ESSENTIALS */}
      {currentStep === 1 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-xl font-bold text-white">Step 1: Game Essentials</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Define the game concept, workshop context, and player limits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Activity Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Crisis Room: The Cyber Ransom Dilemma"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GameCategory)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Catchy Tagline / Hook
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Align your department priorities before the board deadline."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Background Scenario & Story
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide the narrative that sets the stage for participants..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Min Players
              </label>
              <input
                type="number"
                min={2}
                max={50}
                value={minPlayers}
                onChange={(e) => setMinPlayers(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Max Players
              </label>
              <input
                type="number"
                min={2}
                max={100}
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Est. Duration (Minutes)
              </label>
              <input
                type="number"
                min={5}
                max={180}
                value={estimatedDurationMinutes}
                onChange={(e) => setEstimatedDurationMinutes(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Visual Customization */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Game Icon Emoji
              </label>
              <div className="flex gap-2 flex-wrap">
                {EMOJI_OPTIONS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setIcon(e)}
                    className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all ${
                      icon === e
                        ? 'bg-indigo-600 border-indigo-400 scale-110 shadow-md'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Card Header Banner Style
              </label>
              <div className="grid grid-cols-3 gap-2">
                {BANNER_GRADIENTS.map((bg) => (
                  <button
                    key={bg.value}
                    type="button"
                    onClick={() => setBannerColor(bg.value)}
                    className={`h-10 rounded-xl bg-gradient-to-r ${bg.value} border-2 transition-transform ${
                      bannerColor === bg.value
                        ? 'border-white scale-105 shadow-md'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                    title={bg.label}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all"
            >
              Next: Role Designer →
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: ROLES */}
      {currentStep === 2 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Step 2: Role Designer</h2>
              <p className="text-sm text-slate-400 mt-0.5">
                Configure the personas participants will embody, including their confidential briefings and hidden agendas.
              </p>
            </div>
            <button
              onClick={addRole}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-semibold text-xs transition-colors self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add Another Role</span>
            </button>
          </div>

          {/* Roles List */}
          <div className="space-y-6">
            {roles.map((r, idx) => (
              <div
                key={r.id}
                className="bg-slate-950/70 border rounded-2xl p-5 relative shadow-inner"
                style={{ borderColor: `${r.color}50` }}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    {/* Badge Emoji */}
                    <input
                      type="text"
                      maxLength={2}
                      value={r.badge}
                      onChange={(e) => updateRole(idx, { badge: e.target.value })}
                      className="w-12 h-12 text-center text-2xl bg-slate-900 border border-slate-700 rounded-xl focus:outline-none"
                    />
                    <div>
                      <input
                        type="text"
                        value={r.name}
                        onChange={(e) => updateRole(idx, { name: e.target.value })}
                        placeholder="Role Name (e.g. Chief Financial Officer)"
                        className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-white font-bold text-base focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Color picker */}
                    <input
                      type="color"
                      value={r.color}
                      onChange={(e) => updateRole(idx, { color: e.target.value })}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      title="Role theme color"
                    />
                    <button
                      onClick={() => removeRole(idx)}
                      className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                      title="Remove Role"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Public Description (Seen by other players)
                    </label>
                    <input
                      type="text"
                      value={r.publicDescription}
                      onChange={(e) => updateRole(idx, { publicDescription: e.target.value })}
                      placeholder="e.g. Responsible for budget approvals and regulatory compliance."
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-400 mb-1">
                      <Shield className="w-3.5 h-3.5" />
                      <span>Secret Briefing & Private Agenda (Only this participant sees this)</span>
                    </div>
                    <textarea
                      rows={2}
                      value={r.secretBriefing}
                      onChange={(e) => updateRole(idx, { secretBriefing: e.target.value })}
                      placeholder="e.g. Your department budget is secretly under audit. You must cut expenditure by 20% even if it delays delivery."
                      className="w-full bg-slate-900 border border-rose-500/20 rounded-xl p-3 text-rose-200 text-xs focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-indigo-400 mb-1">
                      Key Objectives (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={r.objectives.join(', ')}
                      onChange={(e) =>
                        updateRole(idx, {
                          objectives: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="e.g. Secure approval for project Alpha, Prevent budget cuts"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-all"
            >
              ← Back to Essentials
            </button>
            <button
              onClick={() => setCurrentStep(3)}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all"
            >
              Next: Phase Sequencer →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PHASES */}
      {currentStep === 3 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white">Step 3: Phase & Flow Sequencer</h2>
              <p className="text-sm text-slate-400 mt-0.5">
                Organize the step-by-step game progression, countdown timers, and participant interactive inputs.
              </p>
            </div>
            <button
              onClick={addPhase}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-semibold text-xs transition-colors self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add Another Step</span>
            </button>
          </div>

          {/* Phases List */}
          <div className="space-y-6">
            {phases.map((p, idx) => (
              <div
                key={p.id}
                className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 shadow-inner space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 flex items-center justify-center font-mono font-bold text-xs">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={p.title}
                      onChange={(e) => updatePhase(idx, { title: e.target.value })}
                      placeholder="Step Title"
                      className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1 text-white font-bold text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => movePhase(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800"
                      title="Move Up"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => movePhase(idx, 'down')}
                      disabled={idx === phases.length - 1}
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800"
                      title="Move Down"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removePhase(idx)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg"
                      title="Delete Step"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Step Subtitle / Objective
                    </label>
                    <input
                      type="text"
                      value={p.subtitle}
                      onChange={(e) => updatePhase(idx, { subtitle: e.target.value })}
                      placeholder="One-line summary for participants"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Countdown Timer (Seconds, 0 for untimed)
                    </label>
                    <input
                      type="number"
                      step={30}
                      min={0}
                      value={p.durationSeconds}
                      onChange={(e) =>
                        updatePhase(idx, { durationSeconds: Number(e.target.value) })
                      }
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* Facilitator & Participant Guidance */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-400 mb-1">
                      Facilitator Private Notes (Host Screen)
                    </label>
                    <textarea
                      rows={2}
                      value={p.hostInstructions}
                      onChange={(e) => updatePhase(idx, { hostInstructions: e.target.value })}
                      placeholder="What should the host say, observe, or announce during this step?"
                      className="w-full bg-slate-900 border border-purple-500/20 rounded-xl p-3 text-purple-200 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-indigo-400 mb-1">
                      Participant Screen Instructions
                    </label>
                    <textarea
                      rows={2}
                      value={p.participantInstructions}
                      onChange={(e) =>
                        updatePhase(idx, { participantInstructions: e.target.value })
                      }
                      placeholder="What action instructions should appear on attendees' screens?"
                      className="w-full bg-slate-900 border border-indigo-500/20 rounded-xl p-3 text-indigo-200 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* Interactive Action Widget */}
                <div className="pt-2 border-t border-slate-800/80">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
                        Interactive Action Mechanism
                      </label>
                      <select
                        value={p.action.type}
                        onChange={(e) =>
                          updatePhase(idx, {
                            action: { ...p.action, type: e.target.value as ActionType },
                          })
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                      >
                        <option value="none">Open Discussion / No input needed</option>
                        <option value="text_submission">Text Submission (Ideas / Pitch / Notes)</option>
                        <option value="dot_voting">Priority Dot Voting</option>
                        <option value="resource_trade">Resource Trading (P2P Negotiation)</option>
                        <option value="dilemma">Dilemma Choice (Cooperate / Defect / Multi-choice)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Input Prompt / Question
                      </label>
                      <input
                        type="text"
                        value={p.action.prompt}
                        onChange={(e) =>
                          updatePhase(idx, {
                            action: { ...p.action, prompt: e.target.value },
                          })
                        }
                        placeholder="e.g. Enter your top 2 recommendations"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Dilemma options if selected */}
                  {p.action.type === 'dilemma' && (
                    <div className="mt-3">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                        Choice Options (Comma separated)
                      </label>
                      <input
                        type="text"
                        value={(p.action.options || []).join(', ')}
                        onChange={(e) =>
                          updatePhase(idx, {
                            action: {
                              ...p.action,
                              options: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            },
                          })
                        }
                        placeholder="Cooperate with team, Defect and guard personal reserves, Compromise"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 text-xs focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-all"
            >
              ← Back to Roles
            </button>
            <button
              onClick={() => setCurrentStep(4)}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all"
            >
              Next: Debrief & Takeaways →
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: DEBRIEF */}
      {currentStep === 4 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-xl font-bold text-white">Step 4: Debrief & Key Takeaways</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Formulate the learning synthesis, reflection prompts, and facilitator discussion guide.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Debrief Overview / Summary
            </label>
            <textarea
              rows={3}
              value={debriefOverview}
              onChange={(e) => setDebriefOverview(e.target.value)}
              placeholder="Explain what organizational or behavioral dynamics this simulation reveals..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-indigo-400 mb-2">
              Reflection Questions for the Room (One per line)
            </label>
            <textarea
              rows={3}
              value={reflectionQuestions.join('\n')}
              onChange={(e) =>
                setReflectionQuestions(
                  e.target.value.split('\n').filter((s) => s.trim().length > 0)
                )
              }
              placeholder="Enter questions for the facilitator to ask attendees..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
              Key Actionable Takeaways (One per line)
            </label>
            <textarea
              rows={3}
              value={keyTakeaways.join('\n')}
              onChange={(e) =>
                setKeyTakeaways(
                  e.target.value.split('\n').filter((s) => s.trim().length > 0)
                )
              }
              placeholder="Core professional principles or skills demonstrated..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-purple-400 mb-2">
              Facilitator Coaching Tips (One per line)
            </label>
            <textarea
              rows={2}
              value={facilitatorTips.join('\n')}
              onChange={(e) =>
                setFacilitatorTips(
                  e.target.value.split('\n').filter((s) => s.trim().length > 0)
                )
              }
              placeholder="Tips on managing time pressure, calling on participants, or highlighting dynamics..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-white text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setCurrentStep(3)}
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-all"
            >
              ← Back to Phases
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-xl shadow-emerald-600/25 active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Publishing...' : 'Publish Game to Library'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
