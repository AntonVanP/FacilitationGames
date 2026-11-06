import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { gameStorage } from './games/gameStorage';
import { roomManager } from './rooms/roomManager';
import { setupSocketHandlers } from './socket/handlers';

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ---------------- REST APIs ----------------

// Get all games (built-in + custom)
app.get('/api/games', (req, res) => {
  const games = gameStorage.getAllGames();
  res.json(games);
});

// Get single game
app.get('/api/games/:id', (req, res) => {
  const game = gameStorage.getGameById(req.params.id);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  res.json(game);
});

// Create or update custom game
app.post('/api/games', (req, res) => {
  try {
    const game = gameStorage.saveCustomGame(req.body);
    res.json(game);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Import game definition JSON
app.post('/api/games/import', (req, res) => {
  try {
    const game = gameStorage.importGame(req.body);
    res.json(game);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Delete custom game
app.delete('/api/games/:id', (req, res) => {
  const success = gameStorage.deleteCustomGame(req.params.id);
  if (!success) {
    return res.status(404).json({ error: 'Custom game not found or cannot delete built-in games' });
  }
  res.json({ success: true });
});

// Get room details
app.get('/api/rooms/:code', (req, res) => {
  const room = roomManager.getRoom(req.params.code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  res.json(room);
});

// Serve frontend static build if available
const clientDistPath = path.join(__dirname, '../../client/dist');
app.use(express.static(clientDistPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  const indexPath = path.join(clientDistPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(200).send('FacilitatePlay API Server is running on port 3001.');
    }
  });
});

// Setup WebSockets
setupSocketHandlers(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 FacilitatePlay server running on http://localhost:${PORT}`);
});
