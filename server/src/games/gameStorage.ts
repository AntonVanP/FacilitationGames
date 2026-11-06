import fs from 'fs';
import path from 'path';
import { GameDefinition } from '../types';
import { BUILT_IN_GAMES } from './builtInGames';

const DATA_DIR = path.join(__dirname, '../../data');
const CUSTOM_GAMES_FILE = path.join(DATA_DIR, 'custom-games.json');

function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(CUSTOM_GAMES_FILE)) {
    fs.writeFileSync(CUSTOM_GAMES_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

export class GameStorage {
  private customGames: GameDefinition[] = [];

  constructor() {
    this.loadCustomGames();
  }

  private loadCustomGames(): void {
    try {
      ensureDataDirectory();
      const raw = fs.readFileSync(CUSTOM_GAMES_FILE, 'utf-8');
      this.customGames = JSON.parse(raw);
    } catch (err) {
      console.error('Failed to load custom games from file:', err);
      this.customGames = [];
    }
  }

  private saveCustomGamesToFile(): void {
    try {
      ensureDataDirectory();
      fs.writeFileSync(CUSTOM_GAMES_FILE, JSON.stringify(this.customGames, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write custom games to file:', err);
    }
  }

  public getAllGames(): GameDefinition[] {
    return [...BUILT_IN_GAMES, ...this.customGames];
  }

  public getGameById(id: string): GameDefinition | undefined {
    return this.getAllGames().find((g) => g.id === id);
  }

  public saveCustomGame(game: GameDefinition): GameDefinition {
    const existingIndex = this.customGames.findIndex((g) => g.id === game.id);
    const updatedGame: GameDefinition = {
      ...game,
      isCustom: true,
    };

    if (existingIndex >= 0) {
      this.customGames[existingIndex] = updatedGame;
    } else {
      this.customGames.push(updatedGame);
    }

    this.saveCustomGamesToFile();
    return updatedGame;
  }

  public deleteCustomGame(id: string): boolean {
    const initialLength = this.customGames.length;
    this.customGames = this.customGames.filter((g) => g.id !== id);
    if (this.customGames.length !== initialLength) {
      this.saveCustomGamesToFile();
      return true;
    }
    return false;
  }

  public importGame(gameData: any): GameDefinition {
    // Validate essential properties
    if (!gameData.title || !gameData.roles || !gameData.phases) {
      throw new Error('Invalid game format: title, roles, and phases are required.');
    }

    const importedGame: GameDefinition = {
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

export const gameStorage = new GameStorage();
