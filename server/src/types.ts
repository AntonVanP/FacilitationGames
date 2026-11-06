export type GameCategory =
  | 'Communication'
  | 'Negotiation'
  | 'Agile & Teamwork'
  | 'Creativity'
  | 'Leadership'
  | 'Icebreaker'
  | 'Operations & Supply Chain';

export interface Role {
  id: string;
  name: string;
  badge: string; // e.g., "🧑‍🔬", "🏗️", "👑"
  color: string; // Hex color or Tailwind color token like "#3b82f6"
  publicDescription: string;
  secretBriefing: string;
  startingResources?: Record<string, number>;
  objectives: string[];
}

export type ActionType =
  | 'none'
  | 'text_submission'
  | 'dot_voting'
  | 'resource_trade'
  | 'dilemma'
  | 'beer_game_round';

export interface PhaseAction {
  type: ActionType;
  prompt: string;
  placeholder?: string;
  options?: string[]; // for dilemma or multiple choice
  maxVotes?: number; // for dot voting
  tradeableResources?: string[]; // for resource trading
}

export interface Phase {
  id: string;
  title: string;
  subtitle: string;
  durationSeconds: number; // 0 for untimed
  hostInstructions: string;
  participantInstructions: string;
  roleSpecificInstructions?: Record<string, string>; // roleId -> instructions
  action: PhaseAction;
}

export interface DebriefConfig {
  overview: string;
  reflectionQuestions: string[];
  keyTakeaways: string[];
  facilitatorTips: string[];
}

export interface GameDefinition {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: GameCategory;
  minPlayers: number;
  maxPlayers: number;
  estimatedDurationMinutes: number;
  bannerColor: string;
  icon: string;
  isCustom?: boolean;
  roles: Role[];
  phases: Phase[];
  debrief: DebriefConfig;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  roleId?: string;
  isHost: boolean;
  isOnline: boolean;
  joinedAt: number;
  currentResources?: Record<string, number>;
}

export interface PlayerSubmission {
  id: string;
  playerId: string;
  playerName: string;
  roleId?: string;
  phaseId: string;
  actionType: ActionType;
  payload: any;
  submittedAt: number;
}

export interface TradeProposal {
  id: string;
  fromPlayerId: string;
  fromPlayerName: string;
  fromRoleId?: string;
  toPlayerId: string;
  toPlayerName: string;
  toRoleId?: string;
  offeredResources: Record<string, number>;
  requestedResources: Record<string, number>;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  createdAt: number;
}

export interface RoomTimer {
  duration: number;
  remaining: number;
  isRunning: boolean;
  lastTick: number;
}

// ---------------- MIT BEER GAME TYPES ----------------
export interface BeerGameHistoryPoint {
  week: number;
  demand: number;
  shipped: number;
  inventory: number;
  backlog: number;
  orderPlaced: number;
  cost: number;
}

export interface BeerGameSectorState {
  roleId: 'retailer' | 'wholesaler' | 'distributor' | 'factory';
  playerId?: string;
  playerName?: string;
  inventory: number;
  backlog: number;
  pipelineShipments: number[];
  pipelineOrders: number[];
  currentIncomingOrder: number;
  currentIncomingDelivery: number;
  lastOrderPlaced: number;
  submittedOrderThisWeek?: number;
  cumulativeCost: number;
  history: BeerGameHistoryPoint[];
}

export interface BeerGameSupplyChain {
  teamId: string;
  teamName: string;
  currentWeek: number;
  totalTeamCost: number;
  sectors: {
    retailer: BeerGameSectorState;
    wholesaler: BeerGameSectorState;
    distributor: BeerGameSectorState;
    factory: BeerGameSectorState;
  };
}

export interface RoomState {
  code: string;
  gameId: string;
  game: GameDefinition;
  hostSocketId: string;
  players: Record<string, Player>;
  status: 'lobby' | 'playing' | 'debrief';
  currentPhaseIndex: number;
  timer: RoomTimer;
  submissions: PlayerSubmission[];
  trades: TradeProposal[];
  beerGame?: BeerGameSupplyChain;
  broadcastMessage?: {
    text: string;
    sentAt: number;
  };
}
