"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocketHandlers = setupSocketHandlers;
const roomManager_1 = require("../rooms/roomManager");
const gameStorage_1 = require("../games/gameStorage");
function setupSocketHandlers(io) {
    // Wire room manager notifications to Socket.IO room broadcast
    roomManager_1.roomManager.setOnStateChange((roomCode, room) => {
        io.to(roomCode).emit('room:update', room);
    });
    io.on('connection', (socket) => {
        console.log(`🔌 Socket connected: ${socket.id} (transport: ${socket.conn.transport.name})`);
        // 1. Create a room (Host)
        socket.on('room:create', ({ gameId }, callback) => {
            console.log(`🎮 [room:create] received for game: "${gameId}" from socket: ${socket.id}`);
            try {
                const game = gameStorage_1.gameStorage.getGameById(gameId);
                if (!game) {
                    console.error(`❌ Game not found: ${gameId}`);
                    return callback?.({ error: 'Game not found in catalog' });
                }
                const room = roomManager_1.roomManager.createRoom(game, socket.id);
                socket.join(room.code);
                console.log(`✅ Room created: [${room.code}] for game: "${game.title}". Host: ${socket.id}`);
                callback?.({ room });
            }
            catch (err) {
                console.error('❌ Error creating room:', err);
                callback?.({ error: err.message });
            }
        });
        // 2. Join a room (Host rejoining or Participant joining)
        socket.on('room:join', ({ code, playerId, name, avatar, isHost }, callback) => {
            console.log(`👤 [room:join] code: ${code}, name: ${name}, isHost: ${isHost}, socket: ${socket.id}`);
            try {
                const room = roomManager_1.roomManager.getRoom(code);
                if (!room) {
                    console.warn(`⚠️ Room not found: ${code}`);
                    return callback?.({ error: 'Room not found. Check the code and try again.' });
                }
                socket.join(room.code);
                if (isHost) {
                    // Re-attach host socket
                    room.hostSocketId = socket.id;
                    console.log(`👑 Host attached to room: [${room.code}]`);
                    callback?.({ room });
                }
                else {
                    const { player } = roomManager_1.roomManager.joinRoom(room.code, playerId || socket.id, name, avatar);
                    console.log(`👋 Player joined: "${player.name}" (${player.id}) in room: [${room.code}]`);
                    callback?.({ room, player });
                }
            }
            catch (err) {
                console.error('❌ Error joining room:', err);
                callback?.({ error: err.message });
            }
        });
        // 3. Start game (Host)
        socket.on('room:start', ({ code }, callback) => {
            console.log(`🚀 [room:start] in room: [${code}]`);
            try {
                const room = roomManager_1.roomManager.startGame(code);
                callback?.({ room });
            }
            catch (err) {
                console.error('❌ Error starting room:', err);
                callback?.({ error: err.message });
            }
        });
        // 4. Phase transitions (Host)
        socket.on('room:next_phase', ({ code }, callback) => {
            console.log(`⏭️ [room:next_phase] in room: [${code}]`);
            try {
                const room = roomManager_1.roomManager.nextPhase(code);
                callback?.({ room });
            }
            catch (err) {
                callback?.({ error: err.message });
            }
        });
        socket.on('room:prev_phase', ({ code }, callback) => {
            console.log(`⏮️ [room:prev_phase] in room: [${code}]`);
            try {
                const room = roomManager_1.roomManager.prevPhase(code);
                callback?.({ room });
            }
            catch (err) {
                callback?.({ error: err.message });
            }
        });
        // 5. Timer controls (Host)
        socket.on('room:timer_toggle', ({ code }, callback) => {
            try {
                const room = roomManager_1.roomManager.toggleTimer(code);
                callback?.({ room });
            }
            catch (err) {
                callback?.({ error: err.message });
            }
        });
        socket.on('room:timer_adjust', ({ code, deltaSeconds }, callback) => {
            try {
                const room = roomManager_1.roomManager.adjustTimer(code, deltaSeconds);
                callback?.({ room });
            }
            catch (err) {
                callback?.({ error: err.message });
            }
        });
        // 6. Player submissions (Participant)
        socket.on('player:action', ({ code, playerId, payload }, callback) => {
            console.log(`📝 [player:action] from player: ${playerId} in room: [${code}]`);
            try {
                const submission = roomManager_1.roomManager.submitAction(code, playerId, payload);
                callback?.({ submission });
            }
            catch (err) {
                callback?.({ error: err.message });
            }
        });
        // 7. Trading (Participant)
        socket.on('trade:propose', ({ code, tradeData }, callback) => {
            console.log(`🔄 [trade:propose] in room: [${code}]`);
            try {
                const trade = roomManager_1.roomManager.proposeTrade(code, tradeData);
                callback?.({ trade });
            }
            catch (err) {
                callback?.({ error: err.message });
            }
        });
        socket.on('trade:respond', ({ code, tradeId, accept }, callback) => {
            console.log(`🤝 [trade:respond] trade: ${tradeId}, accept: ${accept} in room: [${code}]`);
            try {
                const trade = roomManager_1.roomManager.respondTrade(code, tradeId, accept);
                callback?.({ trade });
            }
            catch (err) {
                callback?.({ error: err.message });
            }
        });
        // 8. Facilitator broadcast alert banner
        socket.on('host:broadcast', ({ code, text }, callback) => {
            console.log(`📢 [host:broadcast] in room: [${code}]: "${text}"`);
            try {
                roomManager_1.roomManager.setBroadcast(code, text);
                callback?.({ success: true });
            }
            catch (err) {
                callback?.({ error: err.message });
            }
        });
        // 9. Restart to lobby
        socket.on('room:restart', ({ code }, callback) => {
            console.log(`🔄 [room:restart] in room: [${code}]`);
            try {
                roomManager_1.roomManager.restartGame(code);
                callback?.({ success: true });
            }
            catch (err) {
                callback?.({ error: err.message });
            }
        });
        // Disconnect
        socket.on('disconnect', (reason) => {
            console.log(`❌ Socket disconnected: ${socket.id} (${reason})`);
            roomManager_1.roomManager.leaveOrDisconnect(socket.id);
        });
    });
}
