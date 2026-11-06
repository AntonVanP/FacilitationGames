import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Player, RoomState, TradeProposal } from '../types';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  room: RoomState | null;
  player: Player | null;
  isHost: boolean;
  createRoom: (gameId: string) => Promise<RoomState>;
  joinRoom: (
    code: string,
    name: string,
    avatar: string,
    isHost?: boolean
  ) => Promise<{ room: RoomState; player?: Player }>;
  startGame: () => Promise<void>;
  nextPhase: () => Promise<void>;
  prevPhase: () => Promise<void>;
  toggleTimer: () => Promise<void>;
  adjustTimer: (deltaSeconds: number) => Promise<void>;
  submitAction: (payload: any) => Promise<void>;
  proposeTrade: (
    tradeData: Omit<TradeProposal, 'id' | 'status' | 'createdAt'>
  ) => Promise<void>;
  respondTrade: (tradeId: string, accept: boolean) => Promise<void>;
  broadcastAlert: (text: string) => Promise<void>;
  restartGame: () => Promise<void>;
  leaveRoom: () => void;
}

const SocketContext = createContext<SocketContextType | null>(null);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [isHost, setIsHost] = useState(false);

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // In dev, connect to proxy; in prod, connect to origin
    const s = io({
      transports: ['polling', 'websocket'], // Polling first for instant connectivity through firewalls/proxies
      reconnectionAttempts: 20,
      reconnectionDelay: 1000,
      timeout: 10000,
    });

    socketRef.current = s;
    setSocket(s);

    s.on('connect', () => {
      console.log('⚡ [SocketContext] Connected to server, ID:', s.id);
      setIsConnected(true);

      // Attempt session restoration if available
      try {
        const savedSession = localStorage.getItem('facilitateplay_session');
        if (savedSession) {
          const parsed = JSON.parse(savedSession);
          if (parsed.code) {
            console.log('🔄 [SocketContext] Restoring session for room:', parsed.code);
            s.emit(
              'room:join',
              {
                code: parsed.code,
                playerId: parsed.playerId,
                name: parsed.name,
                avatar: parsed.avatar,
                isHost: parsed.isHost,
              },
              (res: any) => {
                if (res?.room) {
                  setRoom(res.room);
                  if (res.player) setPlayer(res.player);
                  if (parsed.isHost) setIsHost(true);
                } else {
                  console.log('Session expired, clearing localStorage');
                  localStorage.removeItem('facilitateplay_session');
                }
              }
            );
          }
        }
      } catch (err) {
        console.error('Failed to restore session', err);
      }
    });

    s.on('connect_error', (err) => {
      console.warn('⚠️ [SocketContext] Connection error:', err.message);
      setIsConnected(false);
    });

    s.on('disconnect', (reason) => {
      console.log('❌ [SocketContext] Disconnected:', reason);
      setIsConnected(false);
    });

    s.on('room:update', (updatedRoom: RoomState) => {
      console.log('📦 [SocketContext] Room updated:', updatedRoom.code, updatedRoom.status);
      setRoom(updatedRoom);
      // Update local player object from room state
      setPlayer((prev) => {
        if (!prev) return null;
        return updatedRoom.players[prev.id] || prev;
      });
    });

    return () => {
      s.disconnect();
    };
  }, []);

  const ensureSocket = async (): Promise<Socket> => {
    const s = socketRef.current || socket;
    if (!s) {
      throw new Error('Socket client is not initialized.');
    }
    if (s.connected) {
      return s;
    }
    // Wait up to 5 seconds for socket connection
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Connection timed out. Please check your network and try again.'));
      }, 5000);

      s.once('connect', () => {
        clearTimeout(timer);
        resolve(s);
      });
    });
  };

  const createRoom = async (gameId: string): Promise<RoomState> => {
    console.log('🎮 [SocketContext] Calling createRoom for game:', gameId);
    const s = await ensureSocket();

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Server took too long to create room. Please try again.'));
      }, 8000);

      s.emit('room:create', { gameId }, (res: any) => {
        clearTimeout(timer);
        console.log('📥 [SocketContext] room:create response:', res);
        if (res?.error) {
          reject(new Error(res.error));
        } else if (res?.room) {
          setRoom(res.room);
          setIsHost(true);
          localStorage.setItem(
            'facilitateplay_session',
            JSON.stringify({ code: res.room.code, isHost: true })
          );
          resolve(res.room);
        } else {
          reject(new Error('Unknown room creation response'));
        }
      });
    });
  };

  const joinRoom = async (
    code: string,
    name: string,
    avatar: string,
    asHost: boolean = false
  ): Promise<{ room: RoomState; player?: Player }> => {
    const s = await ensureSocket();

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Server took too long to join room.'));
      }, 8000);

      const savedSession = localStorage.getItem('facilitateplay_session');
      let existingPlayerId: string | undefined;
      try {
        if (savedSession) {
          const parsed = JSON.parse(savedSession);
          if (parsed.code?.toUpperCase() === code.toUpperCase()) {
            existingPlayerId = parsed.playerId;
          }
        }
      } catch {}

      s.emit(
        'room:join',
        {
          code: code.toUpperCase(),
          playerId: existingPlayerId,
          name,
          avatar,
          isHost: asHost,
        },
        (res: any) => {
          clearTimeout(timer);
          if (res?.error) {
            reject(new Error(res.error));
          } else if (res?.room) {
            setRoom(res.room);
            if (asHost) {
              setIsHost(true);
            } else if (res.player) {
              setPlayer(res.player);
              setIsHost(false);
            }
            localStorage.setItem(
              'facilitateplay_session',
              JSON.stringify({
                code: res.room.code,
                playerId: res.player?.id,
                name: res.player?.name || name,
                avatar: res.player?.avatar || avatar,
                isHost: asHost,
              })
            );
            resolve(res);
          } else {
            reject(new Error('Failed to join room'));
          }
        }
      );
    });
  };

  const startGame = async (): Promise<void> => {
    const s = await ensureSocket();
    if (!room) throw new Error('No active room');
    return new Promise((resolve, reject) => {
      s.emit('room:start', { code: room.code }, (res: any) => {
        if (res?.error) reject(new Error(res.error));
        else resolve();
      });
    });
  };

  const nextPhase = async (): Promise<void> => {
    const s = await ensureSocket();
    if (!room) throw new Error('No active room');
    return new Promise((resolve, reject) => {
      s.emit('room:next_phase', { code: room.code }, (res: any) => {
        if (res?.error) reject(new Error(res.error));
        else resolve();
      });
    });
  };

  const prevPhase = async (): Promise<void> => {
    const s = await ensureSocket();
    if (!room) throw new Error('No active room');
    return new Promise((resolve, reject) => {
      s.emit('room:prev_phase', { code: room.code }, (res: any) => {
        if (res?.error) reject(new Error(res.error));
        else resolve();
      });
    });
  };

  const toggleTimer = async (): Promise<void> => {
    const s = await ensureSocket();
    if (!room) throw new Error('No active room');
    return new Promise((resolve, reject) => {
      s.emit('room:timer_toggle', { code: room.code }, (res: any) => {
        if (res?.error) reject(new Error(res.error));
        else resolve();
      });
    });
  };

  const adjustTimer = async (deltaSeconds: number): Promise<void> => {
    const s = await ensureSocket();
    if (!room) throw new Error('No active room');
    return new Promise((resolve, reject) => {
      s.emit(
        'room:timer_adjust',
        { code: room.code, deltaSeconds },
        (res: any) => {
          if (res?.error) reject(new Error(res.error));
          else resolve();
        }
      );
    });
  };

  const submitAction = async (payload: any): Promise<void> => {
    const s = await ensureSocket();
    if (!room || !player) throw new Error('Not connected');
    return new Promise((resolve, reject) => {
      s.emit(
        'player:action',
        { code: room.code, playerId: player.id, payload },
        (res: any) => {
          if (res?.error) reject(new Error(res.error));
          else resolve();
        }
      );
    });
  };

  const proposeTrade = async (
    tradeData: Omit<TradeProposal, 'id' | 'status' | 'createdAt'>
  ): Promise<void> => {
    const s = await ensureSocket();
    if (!room) throw new Error('No active room');
    return new Promise((resolve, reject) => {
      s.emit('trade:propose', { code: room.code, tradeData }, (res: any) => {
        if (res?.error) reject(new Error(res.error));
        else resolve();
      });
    });
  };

  const respondTrade = async (tradeId: string, accept: boolean): Promise<void> => {
    const s = await ensureSocket();
    if (!room) throw new Error('No active room');
    return new Promise((resolve, reject) => {
      s.emit(
        'trade:respond',
        { code: room.code, tradeId, accept },
        (res: any) => {
          if (res?.error) reject(new Error(res.error));
          else resolve();
        }
      );
    });
  };

  const broadcastAlert = async (text: string): Promise<void> => {
    const s = await ensureSocket();
    if (!room) throw new Error('No active room');
    return new Promise((resolve, reject) => {
      s.emit('host:broadcast', { code: room.code, text }, (res: any) => {
        if (res?.error) reject(new Error(res.error));
        else resolve();
      });
    });
  };

  const restartGame = async (): Promise<void> => {
    const s = await ensureSocket();
    if (!room) throw new Error('No active room');
    return new Promise((resolve, reject) => {
      s.emit('room:restart', { code: room.code }, (res: any) => {
        if (res?.error) reject(new Error(res.error));
        else resolve();
      });
    });
  };

  const leaveRoom = () => {
    localStorage.removeItem('facilitateplay_session');
    setRoom(null);
    setPlayer(null);
    setIsHost(false);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        room,
        player,
        isHost,
        createRoom,
        joinRoom,
        startGame,
        nextPhase,
        prevPhase,
        toggleTimer,
        adjustTimer,
        submitAction,
        proposeTrade,
        respondTrade,
        broadcastAlert,
        restartGame,
        leaveRoom,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
