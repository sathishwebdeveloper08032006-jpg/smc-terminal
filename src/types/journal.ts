export type Session = 'Asian' | 'London' | 'New York';
export type Direction = 'Buy' | 'Sell' | 'Wait';
export type Outcome = 'Win' | 'Loss' | 'BE';
export type Emotion = 'Confident' | 'Anxious' | 'FOMO' | 'Patient' | 'Revenge' | 'Calm' | 'Disciplined' | 'Undisciplined' | 'Greedy' | 'Fearful' | 'Frustrated' | 'Happy' | 'Neutral' | 'Focused';

export const EMOTION_EMOJIS: Record<Emotion, string> = {
  Confident: '\u{1F60E}',
  Anxious: '\u{1F630}',
  FOMO: '\u{1F635}',
  Patient: '\u{1F9D8}',
  Revenge: '\u{1F621}',
  Calm: '\u{1F9D8}',
  Disciplined: '\u{1F9E0}',
  Undisciplined: '\u{1F613}',
  Greedy: '\u{1F911}',
  Fearful: '\u{1F628}',
  Frustrated: '\u{1F624}',
  Happy: '\u{1F604}',
  Neutral: '\u{1F610}',
  Focused: '\u{1F3AF}',
};

export interface Trade {
  id: string;
  date: string;
  pair: string;
  timeframe: string;
  session: Session;
  direction: Direction;
  riskAmount: number;
  reason: string;
  screenshots: string[];
  outcome: Outcome;
  rMultiple: number;
  pnl: number;
  emotion: Emotion;
  whatWentRight: string;
  whatWentWrong: string;
  lesson: string;
  createdAt: string;
  updatedAt: string;
}

export interface JournalStats {
  totalTrades: number;
  wins: number;
  losses: number;
  breakevens: number;
  winRate: number;
  lossRate: number;
  beRate: number;
  totalRGained: number;
  totalRLost: number;
  netR: number;
  netProfit: number;
  profitFactor: number;
  expectancy: number;
  averageRR: number;
  averageWin: number;
  averageLoss: number;
  maxDrawdown: number;
  consecutiveWins: number;
  consecutiveLosses: number;
  sessionPerformance: Record<Session, { trades: number; winRate: number; netR: number; expectancy: number }>;
  pairPerformance: Record<string, { trades: number; winRate: number; netR: number; expectancy: number }>;
  timeframePerformance: Record<string, { trades: number; winRate: number; netR: number }>;
  directionPerformance: Record<Direction, { trades: number; winRate: number; netR: number }>;
  riskConsistency: number;
  emotionAnalysis: Record<Emotion, { count: number; winRate: number; avgR: number }>;
  mostProfitableSession: Session | null;
  mostProfitablePair: string | null;
  equityCurve: { trade: number; cumulativeR: number; cumulativePnl: number }[];
  drawdownCurve: { trade: number; drawdown: number }[];
  // Institutional metrics
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  recoveryFactor: number;
  valueAtRisk95: number;
  maxDrawdownDuration: number;
  avgDrawdownDuration: number;
  averageTradeDuration: number;
  largestWin: number;
  largestLoss: number;
  rMultipleStdDev: number;
  payoffRatio: number;
  kellyPercent: number;
  dayOfWeekPerformance: Record<string, { trades: number; winRate: number; netR: number }>;
  monthlyPnl: { month: string; pnl: number; trades: number }[];
  streakAnalysis: { current: number; type: 'win' | 'loss' | 'none' | null; longestWin: number; longestLoss: number; winStreaks: number[]; lossStreaks: number[] };
  pnlByHour: { hour: number; pnl: number; trades: number }[];
}

export interface JournalData {
  year: string;
  /** Per-month risk amount in USD, keyed by "YYYY-MM". */
  monthlyRisk: Record<string, number>;
  /** Fallback risk used when a month has no explicit value set. */
  defaultRisk: number;
  trades: Trade[];
  stats: JournalStats;
}

export const DEFAULT_RISK = 100;

export function getRiskForMonth(data: Pick<JournalData, 'monthlyRisk' | 'defaultRisk'> | null | undefined, month: string): number {
  if (!data) return DEFAULT_RISK;
  const v = data.monthlyRisk?.[month];
  return v && v > 0 ? v : (data.defaultRisk || DEFAULT_RISK);
}

export interface EncryptedFile {
  salt: number[];
  iv: number[];
  data: number[];
}

export const SESSIONS: Session[] = ['Asian', 'London', 'New York'];
export const DIRECTIONS: Direction[] = ['Buy', 'Sell', 'Wait'];
export const OUTCOMES: Outcome[] = ['Win', 'Loss', 'BE'];
export const EMOTIONS: Emotion[] = ['Confident', 'Anxious', 'FOMO', 'Patient', 'Revenge', 'Calm', 'Disciplined', 'Undisciplined', 'Greedy', 'Fearful', 'Frustrated', 'Happy', 'Neutral', 'Focused'];
export const TIMEFRAMES = ['1m', '5m', '15m', '30m', '1h', '4h', '1D', '1W'];
export const COMMON_PAIRS = [
  'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'NZD/USD', 'USD/CAD',
  'EUR/GBP', 'EUR/JPY', 'GBP/JPY',
  'XAU/USD', 'XAG/USD', 'USOIL',
  'US30', 'NAS100', 'SPX500',
  'BTC/USD', 'ETH/USD', 'SOL/USD', 'BTC/USDT', 'ETH/USDT', 'SOL/USDT',
];

// Currency code to ISO 3166-1 alpha-2 country code mapping for flags
export const CURRENCY_TO_COUNTRY: Record<string, string> = {
  EUR: 'eu',
  USD: 'us',
  GBP: 'gb',
  JPY: 'jp',
  CHF: 'ch',
  AUD: 'au',
  NZD: 'nz',
  CAD: 'ca',
};

// Crypto asset codes (lowercase, for icon lookup)
export const CRYPTO_ASSETS: Record<string, string> = {
  BTC: 'btc',
  ETH: 'eth',
  SOL: 'sol',
  USDT: 'usdt',
  XRP: 'xrp',
  BNB: 'bnb',
  DOGE: 'doge',
  LTC: 'ltc',
  ADA: 'ada',
  DOT: 'dot',
  MATIC: 'matic',
  AVAX: 'avax',
  LINK: 'link',
  UNI: 'uni',
};

export const COMMODITY_ICONS: Record<string, string> = {
  XAU: 'gold',
  XAG: 'silver',
  USOIL: 'oil',
};
