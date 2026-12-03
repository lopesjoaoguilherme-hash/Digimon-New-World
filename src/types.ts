export interface Tamer {
  id: string;
  name: string;
  totalPts: number;
  currentPv: number;
  maxPv: number;
  lastRoll?: number;
  level?: number;
  digimonName: string;
  digimonStage: string;
  avatarUrl: string;
  crest: string;
  badgeColor?: string;
}

export type DiceCount = 1 | 2 | 3 | 4 | 6;

export type ModifierType = 'normal' | '+1' | '+2' | 'vantagem' | 'desvantagem';

export interface RollHistoryItem {
  id: string;
  tamerId: string;
  tamerName: string;
  diceCount: DiceCount;
  diceValues: number[];
  modifier: ModifierType;
  modifierValue: number;
  total: number;
  outcomeType: 'critico' | 'falha' | 'padrao' | 'vantagem';
  outcomeLabel: string;
  timestamp: string; // e.g. "Agora há pouco", "Há 2 minutos"
  dateCreated: number;
  explodingDice?: boolean;
  explodedDiceCount?: number;
}

export interface DirectImageLinkItem {
  id: string;
  title: string;
  category: 'digimon' | 'tamer' | 'arena' | 'crest' | 'logo';
  url: string;
  description: string;
}

export type CombatLogType = 'attack' | 'damage' | 'heal' | 'critical' | 'fumble' | 'info' | 'digivolve';

export interface CombatLogEntry {
  id: string;
  timestamp: string;
  tamerId?: string;
  tamerName: string;
  text: string;
  type: CombatLogType;
  dateCreated: number;
}

export type ActiveTab = 'rolar' | 'historico' | 'tamers' | 'imagens';

export interface BossEncounter {
  id: string;
  name: string;
  digimonName: string;
  stage: string;
  currentPv: number;
  maxPv: number;
  avatarUrl?: string;
  description?: string;
  badgeColor?: string;
  isDefeated?: boolean;
}
