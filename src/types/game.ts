export type Difficulty = 'facil' | 'normal' | 'dificil';

export type WordCategory =
  | 'Animales'
  | 'Historia'
  | 'Ciencia y Espacio'
  | 'Geografía y Países'
  | 'Tecnología'
  | 'Cine y Series'
  | 'Comida'
  | 'Videojuegos'
  | 'Música y Arte'
  | 'Deportes'
  | 'Fantasía y Mitología'
  | 'Personalizada';

export type HeroSkin =
  | 'caballero'
  | 'mago'
  | 'pirata'
  | 'exploradora'
  | 'astronauta'
  | 'ninja';

export type WordSourceFilter = 'todas' | 'predeterminadas' | 'personales';

export type GameStatus = 'PLAYING' | 'WON' | 'LOST';

export type ActiveTab = 'inicio' | 'jugar' | 'duelo' | 'palabras' | 'ajustes';

export interface WordEntry {
  id: string;
  word: string;
  category: WordCategory | string;
  hint: string;
  difficulty: Difficulty;
  isCustom?: boolean;
  createdAt?: number;
}

export interface DuelSession {
  active: boolean;
  player1Name: string;
  player2Name: string;
  player1Score: number;
  player2Score: number;
  setterIndex: 1 | 2;
  round: number;
  awaitingNextWord: boolean;
  isLinkChallenge?: boolean;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
  highScore: number;
  totalPoints: number;
  perfectWins: number;
  hintsAvailable: number;
}

export interface PlayerProfile {
  id: string;
  name: string;
  title: string;
  skin: HeroSkin;
  stats: PlayerStats;
  createdAt: number;
}

export interface AppSettings {
  soundEnabled: boolean;
  showIntroOnStart: boolean;
  crtScanlines: boolean;
  defaultDifficulty: 'todas' | Difficulty;
  lastCheckedUpdateAt: number | null;
}
