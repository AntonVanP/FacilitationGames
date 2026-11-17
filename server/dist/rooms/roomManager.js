"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roomManager = exports.RoomManager = void 0;
const beerGameEngine_1 = require("../games/beerGameEngine");
class RoomManager {
    rooms = new Map();
    timerInterval = null;
    onStateChangeCallback;
    constructor() {
        this.startGlobalTimerLoop();
    }
    setOnStateChange(cb) {
        this.onStateChangeCallback = cb;
    }
    notify(roomCode) {
        const room = this.rooms.get(roomCode);
        if (room && this.onStateChangeCallback) {
            this.onStateChangeCallback(roomCode, room);
        }
    }
    generateCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }
    createRoom(game, hostSocketId) {
        let code = this.generateCode();
        while (this.rooms.has(code)) {
            code = this.generateCode();
        }
        const room = {
            code,
            gameId: game.id,
            game: JSON.parse(JSON.stringify(game)), // deep clone
            hostSocketId,
            players: {},
            status: 'lobby',
            currentPhaseIndex: 0,
            timer: {
                duration: game.phases[0]?.durationSeconds || 0,
                remaining: game.phases[0]?.durationSeconds || 0,
                isRunning: false,
                lastTick: Date.now(),
            },
            submissions: [],
            trades: [],
        };
        this.rooms.set(code, room);
        return room;
    }
    getRoom(code) {
        return this.rooms.get(code.toUpperCase());
    }
    joinRoom(code, playerId, name, avatar) {
        const room = this.getRoom(code);
        if (!room) {
            throw new Error(`Room ${code} not found`);
        }
        // Check if player exists (reconnection)
        let player = room.players[playerId];
        if (player) {
            player.isOnline = true;
            player.name = name || player.name;
            player.avatar = avatar || player.avatar;
        }
        else {
            player = {
                id: playerId,
                name: name || `Participant ${Object.keys(room.players).length + 1}`,
                avatar: avatar || '😊',
                isHost: false,
                isOnline: true,
                joinedAt: Date.now(),
                currentResources: {},
            };
            room.players[playerId] = player;
        }
        this.notify(room.code);
        return { room, player };
    }
    leaveOrDisconnect(socketId) {
        for (const room of this.rooms.values()) {
            if (room.players[socketId]) {
                room.players[socketId].isOnline = false;
                this.notify(room.code);
            }
        }
    }
    assignRoles(room) {
        const playerIds = Object.keys(room.players);
        if (playerIds.length === 0)
            return;
        const availableRoles = [...room.game.roles];
        // Shuffle player IDs
        const shuffledPlayers = [...playerIds].sort(() => Math.random() - 0.5);
        shuffledPlayers.forEach((pId, idx) => {
            // Pick a role cyclically or by index
            const roleIndex = idx % availableRoles.length;
            const assignedRole = availableRoles[roleIndex];
            const player = room.players[pId];
            player.roleId = assignedRole.id;
            // Initialize resources if defined
            if (assignedRole.startingResources) {
                player.currentResources = JSON.parse(JSON.stringify(assignedRole.startingResources));
            }
            else {
                player.currentResources = {};
            }
        });
    }
    startGame(code) {
        const room = this.getRoom(code);
        if (!room)
            throw new Error('Room not found');
        this.assignRoles(room);
        room.status = 'playing';
        room.currentPhaseIndex = 0;
        // Initialize Beer Game simulation state if playing the MIT Beer Game
        if (room.game.id === 'beer-game') {
            const roleMap = {};
            for (const p of Object.values(room.players)) {
                if (p.roleId)
                    roleMap[p.roleId] = { id: p.id, name: p.name };
            }
            room.beerGame = (0, beerGameEngine_1.initializeSupplyChain)(roleMap);
        }
        const firstPhase = room.game.phases[0];
        const duration = firstPhase?.durationSeconds || 0;
        room.timer = {
            duration,
            remaining: duration,
            isRunning: duration > 0,
            lastTick: Date.now(),
        };
        this.notify(room.code);
        return room;
    }
    nextPhase(code) {
        const room = this.getRoom(code);
        if (!room)
            throw new Error('Room not found');
        if (room.currentPhaseIndex < room.game.phases.length - 1) {
            room.currentPhaseIndex++;
            const phase = room.game.phases[room.currentPhaseIndex];
            const duration = phase.durationSeconds || 0;
            room.timer = {
                duration,
                remaining: duration,
                isRunning: duration > 0,
                lastTick: Date.now(),
            };
        }
        else {
            room.status = 'debrief';
            room.timer.isRunning = false;
        }
        this.notify(room.code);
        return room;
    }
    prevPhase(code) {
        const room = this.getRoom(code);
        if (!room)
            throw new Error('Room not found');
        if (room.status === 'debrief') {
            room.status = 'playing';
        }
        else if (room.currentPhaseIndex > 0) {
            room.currentPhaseIndex--;
            const phase = room.game.phases[room.currentPhaseIndex];
            const duration = phase.durationSeconds || 0;
            room.timer = {
                duration,
                remaining: duration,
                isRunning: false,
                lastTick: Date.now(),
            };
        }
        this.notify(room.code);
        return room;
    }
    toggleTimer(code) {
        const room = this.getRoom(code);
        if (!room)
            throw new Error('Room not found');
        room.timer.isRunning = !room.timer.isRunning;
        room.timer.lastTick = Date.now();
        this.notify(room.code);
        return room;
    }
    adjustTimer(code, deltaSeconds) {
        const room = this.getRoom(code);
        if (!room)
            throw new Error('Room not found');
        room.timer.remaining = Math.max(0, room.timer.remaining + deltaSeconds);
        room.timer.duration = Math.max(room.timer.duration, room.timer.remaining);
        this.notify(room.code);
        return room;
    }
    submitAction(code, playerId, payload) {
        const room = this.getRoom(code);
        if (!room)
            throw new Error('Room not found');
        const player = room.players[playerId];
        if (!player)
            throw new Error('Player not found');
        const currentPhase = room.game.phases[room.currentPhaseIndex];
        if (!currentPhase)
            throw new Error('Invalid phase');
        const submission = {
            id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            playerId,
            playerName: player.name,
            roleId: player.roleId,
            phaseId: currentPhase.id,
            actionType: currentPhase.action.type,
            payload,
            submittedAt: Date.now(),
        };
        // If text submission or dilemma, replace existing submission for this player in this phase
        const existingIndex = room.submissions.findIndex((s) => s.playerId === playerId && s.phaseId === currentPhase.id);
        if (existingIndex >= 0) {
            room.submissions[existingIndex] = submission;
        }
        else {
            room.submissions.push(submission);
        }
        this.notify(room.code);
        return submission;
    }
    proposeTrade(code, tradeData) {
        const room = this.getRoom(code);
        if (!room)
            throw new Error('Room not found');
        const trade = {
            ...tradeData,
            id: `trade-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            status: 'pending',
            createdAt: Date.now(),
        };
        room.trades.push(trade);
        this.notify(room.code);
        return trade;
    }
    respondTrade(code, tradeId, accept) {
        const room = this.getRoom(code);
        if (!room)
            throw new Error('Room not found');
        const trade = room.trades.find((t) => t.id === tradeId);
        if (!trade || trade.status !== 'pending') {
            throw new Error('Trade proposal not available');
        }
        if (!accept) {
            trade.status = 'rejected';
            this.notify(room.code);
            return trade;
        }
        // Atomic resource exchange validation
        const fromPlayer = room.players[trade.fromPlayerId];
        const toPlayer = room.players[trade.toPlayerId];
        if (!fromPlayer || !toPlayer) {
            throw new Error('Trade participants not found');
        }
        const fromRes = fromPlayer.currentResources || {};
        const toRes = toPlayer.currentResources || {};
        // Validate fromPlayer has offered resources
        for (const [res, amt] of Object.entries(trade.offeredResources)) {
            if ((fromRes[res] || 0) < amt) {
                throw new Error(`${fromPlayer.name} does not have enough ${res}`);
            }
        }
        // Validate toPlayer has requested resources
        for (const [res, amt] of Object.entries(trade.requestedResources)) {
            if ((toRes[res] || 0) < amt) {
                throw new Error(`${toPlayer.name} does not have enough ${res}`);
            }
        }
        // Execute transfer
        for (const [res, amt] of Object.entries(trade.offeredResources)) {
            fromRes[res] = (fromRes[res] || 0) - amt;
            toRes[res] = (toRes[res] || 0) + amt;
        }
        for (const [res, amt] of Object.entries(trade.requestedResources)) {
            toRes[res] = (toRes[res] || 0) - amt;
            fromRes[res] = (fromRes[res] || 0) + amt;
        }
        trade.status = 'accepted';
        this.notify(room.code);
        return trade;
    }
    setBroadcast(code, text) {
        const room = this.getRoom(code);
        if (!room)
            return;
        room.broadcastMessage = text ? { text, sentAt: Date.now() } : undefined;
        this.notify(room.code);
    }
    restartGame(code) {
        const room = this.getRoom(code);
        if (!room)
            return;
        room.status = 'lobby';
        room.currentPhaseIndex = 0;
        room.submissions = [];
        room.trades = [];
        room.broadcastMessage = undefined;
        for (const p of Object.values(room.players)) {
            p.roleId = undefined;
            p.currentResources = {};
        }
        this.notify(room.code);
    }
    startGlobalTimerLoop() {
        this.timerInterval = setInterval(() => {
            let changed = false;
            for (const room of this.rooms.values()) {
                if (room.status === 'playing' && room.timer.isRunning) {
                    if (room.timer.remaining > 0) {
                        room.timer.remaining--;
                        changed = true;
                    }
                    else {
                        room.timer.isRunning = false;
                        changed = true;
                    }
                    if (changed) {
                        this.notify(room.code);
                    }
                }
            }
        }, 1000);
    }
}
exports.RoomManager = RoomManager;
exports.roomManager = new RoomManager();
