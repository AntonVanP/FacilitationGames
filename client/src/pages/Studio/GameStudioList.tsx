import React, { useEffect, useState, useRef } from 'react';
import { GameDefinition } from '../../types';
import {
  Plus,
  Play,
  Copy,
  Download,
  Upload,
  Trash2,
  Users,
  Clock,
  Sparkles,
  Layers,
  Edit,
  Loader2,
} from 'lucide-react';

interface GameStudioListProps {
  onEditGame: (game: GameDefinition | null) => void;
  onLaunchGame: (gameId: string) => Promise<void> | void;
}

export const GameStudioList: React.FC<GameStudioListProps> = ({
  onEditGame,
  onLaunchGame,
}) => {
  const [games, setGames] = useState<GameDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [launchingId, setLaunchingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/games');
      const data = await res.json();
      setGames(data);
    } catch (err) {
      console.error('Failed to load games', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGames();
  }, []);

  const handleLaunch = async (gameId: string) => {
    try {
      setLaunchingId(gameId);
      await onLaunchGame(gameId);
    } catch (err) {
      console.error('Launch error in studio list:', err);
    } finally {
      setLaunchingId(null);
    }
  };

  const handleExport = (game: GameDefinition) => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(game, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${game.id || 'game'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch('/api/games/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });

      if (res.ok) {
        alert('Game imported successfully!');
        fetchGames();
      } else {
        const err = await res.json();
        alert('Import failed: ' + (err.error || 'Invalid file'));
      }
    } catch (err) {
      alert('Failed to parse JSON file');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await fetch(`/api/games/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchGames();
      } else {
        alert('Cannot delete this game (built-in templates cannot be deleted).');
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleClone = (game: GameDefinition) => {
    const cloned: GameDefinition = {
      ...JSON.parse(JSON.stringify(game)),
      id: `custom-${Date.now()}`,
      title: `${game.title} (Custom Clone)`,
      isCustom: true,
    };
    onEditGame(cloned);
  };

  const categories = ['all', 'Negotiation', 'Creativity', 'Agile & Teamwork', 'Communication'];

  const filteredGames =
    filterCategory === 'all'
      ? games
      : games.filter((g) => g.category === filterCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-wider text-xs mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Workshop Activity Studio</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Activity & Game Library
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Choose a ready-to-run game, clone a template, or create custom roleplay activities for your team.
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-sm transition-colors"
          >
            <Upload className="w-4 h-4 text-slate-400" />
            <span>Import JSON</span>
          </button>

          <button
            onClick={() => onEditGame(null)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/25 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Game</span>
          </button>
        </div>
      </div>

      {/* Categories Bar */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              filterCategory === cat
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
            }`}
          >
            {cat === 'all' ? 'All Activities' : cat}
          </button>
        ))}
      </div>

      {/* Games Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-500">Loading games catalog...</div>
      ) : filteredGames.length === 0 ? (
        <div className="py-20 text-center bg-slate-900/50 rounded-3xl border border-slate-800">
          <Layers className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-300">No activities found</h3>
          <p className="text-slate-500 text-sm mt-1">
            Create your first custom game or choose another filter category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGames.map((game) => (
            <div
              key={game.id}
              className="group bg-slate-900/70 border border-slate-800 hover:border-indigo-500/50 rounded-3xl overflow-hidden flex flex-col justify-between transition-all hover:shadow-xl hover:shadow-indigo-500/10"
            >
              <div>
                {/* Banner Header */}
                <div
                  className={`h-28 bg-gradient-to-r ${game.bannerColor} p-4 flex items-start justify-between relative overflow-hidden`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-black/30 backdrop-blur-md flex items-center justify-center text-2xl border border-white/20">
                    {game.icon}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-[11px] font-bold tracking-wide uppercase text-white/90 border border-white/10">
                    {game.category}
                  </span>
                </div>

                {/* Body Content */}
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
                      {game.title}
                    </h3>
                    {game.isCustom && (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        Custom
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-indigo-200/80 font-medium mb-3">
                    {game.tagline}
                  </p>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                    {game.description}
                  </p>

                  {/* Badges / Stats */}
                  <div className="flex items-center gap-4 text-xs text-slate-400 border-t border-slate-800/80 pt-3">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      {game.minPlayers} - {game.maxPlayers} players
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      ~{game.estimatedDurationMinutes} mins
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-emerald-400" />
                      {game.roles.length} roles, {game.phases.length} steps
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="p-4 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleExport(game)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    title="Export JSON"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleClone(game)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    title="Clone as Template"
                  >
                    <Copy className="w-4 h-4" />
                  </button>

                  {game.isCustom && (
                    <>
                      <button
                        onClick={() => onEditGame(game)}
                        className="p-2 rounded-xl text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
                        title="Edit Game"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(game.id, game.title)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete Game"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => handleLaunch(game.id)}
                  disabled={launchingId !== null}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold text-xs transition-all shadow-md shadow-indigo-600/20 active:scale-95"
                >
                  {launchingId === game.id ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating Room...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Host Session</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
