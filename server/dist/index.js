"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const gameStorage_1 = require("./games/gameStorage");
const roomManager_1 = require("./rooms/roomManager");
const handlers_1 = require("./socket/handlers");
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
// ---------------- REST APIs ----------------
// Get all games (built-in + custom)
app.get('/api/games', (req, res) => {
    const games = gameStorage_1.gameStorage.getAllGames();
    res.json(games);
});
// Get single game
app.get('/api/games/:id', (req, res) => {
    const game = gameStorage_1.gameStorage.getGameById(req.params.id);
    if (!game) {
        return res.status(404).json({ error: 'Game not found' });
    }
    res.json(game);
});
// Create or update custom game
app.post('/api/games', (req, res) => {
    try {
        const game = gameStorage_1.gameStorage.saveCustomGame(req.body);
        res.json(game);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
// Import game definition JSON
app.post('/api/games/import', (req, res) => {
    try {
        const game = gameStorage_1.gameStorage.importGame(req.body);
        res.json(game);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
// Delete custom game
app.delete('/api/games/:id', (req, res) => {
    const success = gameStorage_1.gameStorage.deleteCustomGame(req.params.id);
    if (!success) {
        return res.status(404).json({ error: 'Custom game not found or cannot delete built-in games' });
    }
    res.json({ success: true });
});
// Get room details
app.get('/api/rooms/:code', (req, res) => {
    const room = roomManager_1.roomManager.getRoom(req.params.code);
    if (!room) {
        return res.status(404).json({ error: 'Room not found' });
    }
    res.json(room);
});
// Serve frontend static build if available
const clientDistPath = path_1.default.join(__dirname, '../../client/dist');
app.use(express_1.default.static(clientDistPath));
app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
        return next();
    }
    const indexPath = path_1.default.join(clientDistPath, 'index.html');
    res.sendFile(indexPath, (err) => {
        if (err) {
            res.status(200).send('FacilitatePlay API Server is running on port 3001.');
        }
    });
});
// Setup WebSockets
(0, handlers_1.setupSocketHandlers)(io);
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`🚀 FacilitatePlay server running on http://localhost:${PORT}`);
});
