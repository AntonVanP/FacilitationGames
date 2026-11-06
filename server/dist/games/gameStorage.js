"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.gameStorage = exports.GameStorage = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const builtInGames_1 = require("./builtInGames");
const DATA_DIR = path_1.default.join(__dirname, '../../data');
const CUSTOM_GAMES_FILE = path_1.default.join(DATA_DIR, 'custom-games.json');
function ensureDataDirectory() {
    if (!fs_1.default.existsSync(DATA_DIR)) {
        fs_1.default.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs_1.default.existsSync(CUSTOM_GAMES_FILE)) {
        fs_1.default.writeFileSync(CUSTOM_GAMES_FILE, JSON.stringify([], null, 2), 'utf-8');
    }
}
class GameStorage {
    customGames = [];
    constructor() {
        this.loadCustomGames();
    }
    loadCustomGames() {
        try {
            ensureDataDirectory();
            const raw = fs_1.default.readFileSync(CUSTOM_GAMES_FILE, 'utf-8');
            this.customGames = JSON.parse(raw);
        }
        catch (err) {
            console.error('Failed to load custom games from file:', err);
            this.customGames = [];
        }
    }
    saveCustomGamesToFile() {
        try {
            ensureDataDirectory();
            fs_1.default.writeFileSync(CUSTOM_GAMES_FILE, JSON.stringify(this.customGames, null, 2), 'utf-8');
        }
        catch (err) {
            console.error('Failed to write custom games to file:', err);
        }
    }
    getAllGames() {
        return [...builtInGames_1.BUILT_IN_GAMES, ...this.customGames];
    }
    getGameById(id) {
        return this.getAllGames().find((g) => g.id === id);
    }
    saveCustomGame(game) {
        const existingIndex = this.customGames.findIndex((g) => g.id === game.id);
        const updatedGame = {
            ...game,
            isCustom: true,
        };
        if (existingIndex >= 0) {
            this.customGames[existingIndex] = updatedGame;
        }
        else {
            this.customGames.push(updatedGame);
        }
        this.saveCustomGamesToFile();
        return updatedGame;
    }
    deleteCustomGame(id) {
        const initialLength = this.customGames.length;
        this.customGames = this.customGames.filter((g) => g.id !== id);
        if (this.customGames.length !== initialLength) {
            this.saveCustomGamesToFile();
            return true;
        }
        return false;
    }
    importGame(gameData) {
        // Validate essential properties
        if (!gameData.title || !gameData.roles || !gameData.phases) {
            throw new Error('Invalid game format: title, roles, and phases are required.');
        }
        const importedGame = {
            id: `custom-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            title: gameData.title,
            tagline: gameData.tagline || 'Custom Workshop Activity',
            description: gameData.description || '',
            category: gameData.category || 'Agile & Teamwork',
            minPlayers: Number(gameData.minPlayers) || 3,
            maxPlayers: Number(gameData.maxPlayers) || 20,
            estimatedDurationMinutes: Number(gameData.estimatedDurationMinutes) || 25,
            bannerColor: gameData.bannerColor || 'from-indigo-600 to-purple-800',
            icon: gameData.icon || '🎯',
            isCustom: true,
            roles: gameData.roles || [],
            phases: gameData.phases || [],
            debrief: gameData.debrief || {
                overview: 'Session debrief and reflection.',
                reflectionQuestions: ['What worked well?', 'What was challenging?'],
                keyTakeaways: ['Communication is key.'],
                facilitatorTips: ['Encourage everyone to share one learning point.'],
            },
        };
        return this.saveCustomGame(importedGame);
    }
}
exports.GameStorage = GameStorage;
exports.gameStorage = new GameStorage();
