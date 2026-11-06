import React, { useState, useEffect } from 'react';
import { SocketProvider, useSocket } from './context/SocketContext';
import { Navbar } from './components/Navbar';
import { BroadcastBanner } from './components/BroadcastBanner';
import { HomePage } from './pages/HomePage';
import { GameStudioList } from './pages/Studio/GameStudioList';
import { GameEditor } from './pages/Studio/GameEditor';
import { HostLobby } from './pages/HostView/HostLobby';
import { HostCockpit } from './pages/HostView/HostCockpit';
import { HostDebrief } from './pages/HostView/HostDebrief';
import { ParticipantLobby } from './pages/ParticipantView/ParticipantLobby';
import { ParticipantGameView } from './pages/ParticipantView/ParticipantGameView';
import { GameDefinition } from './types';
import { Loader2 } from 'lucide-react';

const AppContent: React.FC = () => {
  const { room, isHost, createRoom } = useSocket();
  const [currentView, setCurrentView] = useState<string>('home');
  const [editingGame, setEditingGame] = useState<GameDefinition | null | 'new'>(null);

  // Sync view when room state changes
  useEffect(() => {
    if (room) {
      if (isHost) {
        setCurrentView('host');
      } else {
        setCurrentView('player');
      }
    }
  }, [room?.code, isHost]);

  const handleLaunchGameAsHost = async (gameId: string) => {
    try {
      console.log('App: Launching game as host:', gameId);
      await createRoom(gameId);
      setCurrentView('host');
    } catch (err: any) {
      console.error('App: Launch failed:', err);
      alert('Failed to launch room: ' + (err.message || 'Error'));
    }
  };

  const renderMainContent = () => {
    // 1. GAME STUDIO & BUILDER
    if (currentView === 'studio') {
      if (editingGame !== null) {
        return (
          <GameEditor
            initialGame={editingGame === 'new' ? null : editingGame}
            onSaveSuccess={() => {
              setEditingGame(null);
            }}
            onCancel={() => setEditingGame(null)}
          />
        );
      }
      return (
        <GameStudioList
          onEditGame={(g) => setEditingGame(g || 'new')}
          onLaunchGame={handleLaunchGameAsHost}
        />
      );
    }

    // 2. HOST FLOW
    if (currentView === 'host') {
      if (!room) {
        return (
          <div className="py-32 text-center">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white">Initializing Host Session...</h3>
            <p className="text-xs text-slate-400 mt-1">Connecting and setting up room code.</p>
          </div>
        );
      }
      if (room.status === 'lobby') {
        return <HostLobby />;
      }
      if (room.status === 'playing') {
        return <HostCockpit />;
      }
      if (room.status === 'debrief') {
        return <HostDebrief />;
      }
    }

    // 3. PARTICIPANT FLOW
    if (currentView === 'player') {
      if (!room) {
        return (
          <HomePage
            onHostNewSession={() => setCurrentView('studio')}
            onOpenStudio={() => setCurrentView('studio')}
            onJoined={() => setCurrentView('player')}
          />
        );
      }
      if (room.status === 'lobby') {
        return <ParticipantLobby />;
      }
      return <ParticipantGameView />;
    }

    // 4. HOME PAGE (Default)
    return (
      <HomePage
        onHostNewSession={() => setCurrentView('studio')}
        onOpenStudio={() => setCurrentView('studio')}
        onJoined={() => setCurrentView('player')}
      />
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      <div>
        <Navbar currentView={currentView} setCurrentView={setCurrentView} />
        {room && <BroadcastBanner message={room.broadcastMessage} />}
        <main>{renderMainContent()}</main>
      </div>

      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>FacilitatePlay - Workshop Facilitation & Role-Playing Platform</span>
          <span>Crafted for high-engagement collaborative sessions</span>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <SocketProvider>
      <AppContent />
    </SocketProvider>
  );
};

export default App;
