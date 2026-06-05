import React, { createContext, useContext, useState, useCallback, useMemo, useRef } from 'react';
import type { JournalData, Trade, EncryptedFile } from '../types/journal';
import { DEFAULT_RISK, getRiskForMonth } from '../types/journal';
import { encrypt, decrypt, downloadEncryptedFile, generateId } from '../utils/crypto';
import { calculateStats } from '../utils/stats';

type AppView = 'loading' | 'onboarding' | 'password' | 'dashboard' | 'error';
export type TimeFilter =
  | 'all'
  | 'today'
  | 'yesterday'
  | 'week'
  | 'month'
  | '7d'
  | '30d'
  | '1M'
  | '3M'
  | '6M'
  | 'YTD'
  | 'custom';

interface CachedVault {
  encrypted: EncryptedFile | null;
  data: JournalData | null;
  password: string;
}

interface JournalContextType {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  availableYears: string[];
  journalData: JournalData | null;
  encryptedData: EncryptedFile | null;
  isLocked: boolean;
  isLoading: boolean;
  error: string | null;
  password: string;
  view: AppView;
  screenshotBaseUrl: string;
  timeFilter: TimeFilter;
  setTimeFilter: (filter: TimeFilter) => void;
  customDateFrom: string;
  setCustomDateFrom: (date: string) => void;
  customDateTo: string;
  setCustomDateTo: (date: string) => void;
  filteredTrades: Trade[];
  filteredStats: JournalData | null;
  /** Risk applied to the currently-active filter (month-aware). */
  activeRisk: number;
  /** Month used to derive activeRisk (YYYY-MM). */
  activeRiskMonth: string;
  getRiskForMonth: (month: string) => number;
  updateMonthlyRisk: (month: string, risk: number) => void;
  setPassword: (password: string) => void;
  fetchAndDecrypt: () => Promise<void>;
  createNewJournal: (password: string) => Promise<void>;
  decryptWithPassword: (pwd: string) => Promise<void>;
  addTrade: (trade: Omit<Trade, 'id' | 'createdAt' | 'updatedAt' | 'pnl'>) => void;
  updateTrade: (id: string, trade: Partial<Trade>) => void;
  deleteTrade: (id: string) => void;
  restoreTrade: (trade: Trade) => void;
  exportJournal: () => Promise<void>;
  lock: () => void;
  retryFetch: () => Promise<void>;
  importEncryptedFile: (file: File, password: string) => Promise<void>;
  goToOnboarding: () => void;
}

const JournalContext = createContext<JournalContextType | null>(null);

function getCurrentYear(): string {
  return String(new Date().getFullYear());
}

function vaultUrl(year: string): string {
  return `https://trading-journal-${year}.netlify.app/data.enc.json`;
}

function screenshotsBase(year: string): string {
  return `https://trading-journal-${year}.netlify.app/screenshots/`;
}

function createEmptyJournal(year: string): JournalData {
  return {
    year,
    monthlyRisk: {},
    defaultRisk: DEFAULT_RISK,
    trades: [],
    stats: calculateStats([], DEFAULT_RISK),
  };
}

// Migrate any legacy payload into the new yearly + monthly-risk shape.
function normalizeJournal(raw: any, fallbackYear: string): JournalData {
  const year: string =
    raw?.year ?? (typeof raw?.month === 'string' ? String(raw.month).slice(0, 4) : fallbackYear);
  const legacyRisk: number = Number(raw?.fixedTradeRisk);
  const defaultRisk: number = Number(raw?.defaultRisk) > 0
    ? Number(raw.defaultRisk)
    : (legacyRisk > 0 ? legacyRisk : DEFAULT_RISK);
  const monthlyRisk: Record<string, number> =
    raw?.monthlyRisk && typeof raw.monthlyRisk === 'object' ? { ...raw.monthlyRisk } : {};
  const trades: Trade[] = Array.isArray(raw?.trades) ? raw.trades : [];
  return { year, monthlyRisk, defaultRisk, trades, stats: calculateStats(trades, defaultRisk) };
}

function monthKey(date: string): string {
  return (date || '').slice(0, 7);
}

function pickActiveRiskMonth(
  filter: TimeFilter,
  customFrom: string,
  selectedYear: string,
  filteredTrades: Trade[],
): string {
  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  switch (filter) {
    case 'today':
    case 'yesterday':
    case 'week':
    case '7d':
    case '30d':
    case '1M':
    case 'month':
      return currentMonth;
    case 'custom':
      if (customFrom) return monthKey(customFrom);
      return filteredTrades[0] ? monthKey(filteredTrades[0].date) : currentMonth;
    case '3M':
    case '6M':
    case 'YTD':
    case 'all':
    default:
      if (filteredTrades.length > 0) {
        // Use the most recent month present in the filtered set.
        const months = filteredTrades.map(t => monthKey(t.date)).sort();
        return months[months.length - 1];
      }
      return selectedYear === currentMonth.slice(0, 4) ? currentMonth : `${selectedYear}-01`;
  }
}

function applyTimeFilter(
  trades: Trade[],
  filter: TimeFilter,
  customFrom: string,
  customTo: string,
  selectedYear: string,
): Trade[] {
  const now = new Date();
  const today = now.toISOString().split('T')[0];

  const monthsAgo = (n: number) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - n);
    return d.toISOString().split('T')[0];
  };

  switch (filter) {
    case 'today':
      return trades.filter(t => t.date === today);
    case 'yesterday': {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      return trades.filter(t => t.date === y.toISOString().split('T')[0]);
    }
    case 'week': {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      const startStr = startOfWeek.toISOString().split('T')[0];
      return trades.filter(t => t.date >= startStr && t.date <= today);
    }
    case 'month':
      return trades.filter(t => t.date.startsWith(today.slice(0, 7)));
    case '7d': {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      return trades.filter(t => t.date >= d.toISOString().split('T')[0] && t.date <= today);
    }
    case '30d': {
      const d = new Date(now);
      d.setDate(d.getDate() - 30);
      return trades.filter(t => t.date >= d.toISOString().split('T')[0] && t.date <= today);
    }
    case '1M':
      return trades.filter(t => t.date >= monthsAgo(1) && t.date <= today);
    case '3M':
      return trades.filter(t => t.date >= monthsAgo(3) && t.date <= today);
    case '6M':
      return trades.filter(t => t.date >= monthsAgo(6) && t.date <= today);
    case 'YTD':
      return trades.filter(t => t.date >= `${selectedYear}-01-01` && t.date <= today);
    case 'custom':
      if (customFrom && customTo) return trades.filter(t => t.date >= customFrom && t.date <= customTo);
      if (customFrom) return trades.filter(t => t.date === customFrom);
      if (customTo) return trades.filter(t => t.date === customTo);
      return trades;
    default:
      return trades;
  }
}

export function JournalProvider({ children }: { children: React.ReactNode }) {
  const [selectedYear, setSelectedYearState] = useState(getCurrentYear());
  const [journalData, setJournalData] = useState<JournalData | null>(null);
  const [encryptedData, setEncryptedData] = useState<EncryptedFile | null>(null);
  const [isLocked, setIsLocked] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [view, setView] = useState<AppView>('loading');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [customDateFrom, setCustomDateFrom] = useState('');
  const [customDateTo, setCustomDateTo] = useState('');

  // Cache decrypted vaults per year for instant year-switching after first decrypt.
  const vaultCacheRef = useRef<Map<string, CachedVault>>(new Map());
  const yearRef = useRef(selectedYear);
  yearRef.current = selectedYear;

  const currentYearNum = new Date().getFullYear();
  const availableYears = useMemo(
    () => Array.from({ length: 7 }, (_, i) => String(currentYearNum - 3 + i)),
    [currentYearNum],
  );

  const resetTransient = useCallback(() => {
    setError(null);
    setTimeFilter('month');
    setCustomDateFrom('');
    setCustomDateTo('');
  }, []);

  // Lazy fetch the yearly encrypted vault. Uses cache when present.
  const loadYear = useCallback(async (year: string) => {
    resetTransient();

    const cached = vaultCacheRef.current.get(year);
    if (cached?.data && cached.password) {
      setEncryptedData(cached.encrypted);
      setJournalData(cached.data);
      setPassword(cached.password);
      setIsLocked(false);
      setView('dashboard');
      return;
    }
    if (cached?.encrypted) {
      setEncryptedData(cached.encrypted);
      setJournalData(null);
      setIsLocked(true);
      setView('password');
      return;
    }

    setJournalData(null);
    setEncryptedData(null);
    setIsLocked(true);
    setPassword('');
    setIsLoading(true);
    try {
      const response = await fetch(vaultUrl(year));
      if (!response.ok) throw new Error('FETCH_FAILED');
      const encryptedFile: EncryptedFile = await response.json();
      vaultCacheRef.current.set(year, { encrypted: encryptedFile, data: null, password: '' });
      setEncryptedData(encryptedFile);
      setView('password');
    } catch {
      setView('onboarding');
    } finally {
      setIsLoading(false);
    }
  }, [resetTransient]);

  const setSelectedYear = useCallback((year: string) => {
    setSelectedYearState(year);
    yearRef.current = year;
    void loadYear(year);
  }, [loadYear]);

  const screenshotBaseUrl = useMemo(() => screenshotsBase(selectedYear), [selectedYear]);

  const filteredTrades = useMemo(() => {
    if (!journalData) return [];
    return applyTimeFilter(journalData.trades, timeFilter, customDateFrom, customDateTo, selectedYear);
  }, [journalData, timeFilter, customDateFrom, customDateTo, selectedYear]);

  const activeRiskMonth = useMemo(
    () => journalData ? pickActiveRiskMonth(timeFilter, customDateFrom, selectedYear, filteredTrades) : '',
    [journalData, timeFilter, customDateFrom, selectedYear, filteredTrades],
  );

  const activeRisk = useMemo(
    () => journalData ? getRiskForMonth(journalData, activeRiskMonth) : DEFAULT_RISK,
    [journalData, activeRiskMonth],
  );

  const filteredStats = useMemo(() => {
    if (!journalData) return null;
    const stats = calculateStats(filteredTrades, activeRisk);
    return { ...journalData, trades: filteredTrades, stats };
  }, [journalData, filteredTrades, activeRisk]);

  const getRiskForMonthCb = useCallback(
    (month: string) => getRiskForMonth(journalData, month),
    [journalData],
  );

  const fetchAndDecrypt = useCallback(async () => {
    await loadYear(yearRef.current);
  }, [loadYear]);

  const decryptWithPassword = useCallback(async (pwd: string) => {
    if (!encryptedData) return;
    setIsLoading(true);
    setError(null);
    try {
      const decrypted = await decrypt(encryptedData, pwd);
      const data = normalizeJournal(JSON.parse(decrypted), yearRef.current);
      setJournalData(data);
      setPassword(pwd);
      setIsLocked(false);
      setTimeFilter('month');
      setView('dashboard');
      vaultCacheRef.current.set(yearRef.current, { encrypted: encryptedData, data, password: pwd });
    } catch {
      setError('Wrong password or corrupted data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [encryptedData]);

  const persistCache = useCallback((data: JournalData, encrypted: EncryptedFile | null, pwd: string) => {
    vaultCacheRef.current.set(yearRef.current, { encrypted, data, password: pwd });
  }, []);

  const createNewJournal = useCallback(async (pwd: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const year = yearRef.current;
      const emptyJournal = createEmptyJournal(year);
      const encrypted = await encrypt(JSON.stringify(emptyJournal), pwd);
      setEncryptedData(encrypted);
      emptyJournal.stats = calculateStats(emptyJournal.trades, emptyJournal.defaultRisk);
      setJournalData(emptyJournal);
      setPassword(pwd);
      setIsLocked(false);
      setTimeFilter('all');
      setView('dashboard');
      persistCache(emptyJournal, encrypted, pwd);
      downloadEncryptedFile(encrypted, `trading-journal-${year}.enc.json`);
    } catch {
      setError('Failed to create journal. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [persistCache]);

  const importEncryptedFile = useCallback(async (file: File, pwd: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const text = await file.text();
      const encryptedFile: EncryptedFile = JSON.parse(text);
      setEncryptedData(encryptedFile);
      const decrypted = await decrypt(encryptedFile, pwd);
      const data = normalizeJournal(JSON.parse(decrypted), yearRef.current);
      // If the imported vault declares a year, switch to it.
      if (data.year && data.year !== yearRef.current) {
        setSelectedYearState(data.year);
        yearRef.current = data.year;
      }
      setJournalData(data);
      setPassword(pwd);
      setIsLocked(false);
      setTimeFilter('all');
      setView('dashboard');
      persistCache(data, encryptedFile, pwd);
    } catch {
      setError('Wrong password or corrupted file. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [persistCache]);

  const commitJournal = useCallback((next: JournalData) => {
    setJournalData(next);
    const cur = vaultCacheRef.current.get(yearRef.current);
    vaultCacheRef.current.set(yearRef.current, {
      encrypted: cur?.encrypted ?? null,
      data: next,
      password: cur?.password ?? '',
    });
  }, []);

  const addTrade = useCallback((trade: Omit<Trade, 'id' | 'createdAt' | 'updatedAt' | 'pnl'>) => {
    setJournalData(prev => {
      if (!prev) return prev;
      const now = new Date().toISOString();
      const pnl = trade.rMultiple * trade.riskAmount;
      const newTrade: Trade = { ...trade, id: generateId(), pnl, createdAt: now, updatedAt: now };
      const updatedTrades = [...prev.trades, newTrade];
      const next = { ...prev, trades: updatedTrades, stats: calculateStats(updatedTrades, prev.defaultRisk) };
      commitJournal(next);
      return next;
    });
  }, [commitJournal]);

  const updateTrade = useCallback((id: string, updates: Partial<Trade>) => {
    setJournalData(prev => {
      if (!prev) return prev;
      const updatedTrades = prev.trades.map(t => {
        if (t.id !== id) return t;
        const updated = { ...t, ...updates, updatedAt: new Date().toISOString() };
        if (updates.rMultiple !== undefined || updates.riskAmount !== undefined) {
          updated.pnl = updated.rMultiple * updated.riskAmount;
        }
        return updated;
      });
      const next = { ...prev, trades: updatedTrades, stats: calculateStats(updatedTrades, prev.defaultRisk) };
      commitJournal(next);
      return next;
    });
  }, [commitJournal]);

  const deleteTrade = useCallback((id: string) => {
    setJournalData(prev => {
      if (!prev) return prev;
      const updatedTrades = prev.trades.filter(t => t.id !== id);
      const next = { ...prev, trades: updatedTrades, stats: calculateStats(updatedTrades, prev.defaultRisk) };
      commitJournal(next);
      return next;
    });
  }, [commitJournal]);

  const restoreTrade = useCallback((trade: Trade) => {
    setJournalData(prev => {
      if (!prev) return prev;
      if (prev.trades.some(t => t.id === trade.id)) return prev;
      const updatedTrades = [...prev.trades, trade].sort((a, b) => b.date.localeCompare(a.date));
      const next = { ...prev, trades: updatedTrades, stats: calculateStats(updatedTrades, prev.defaultRisk) };
      commitJournal(next);
      return next;
    });
  }, [commitJournal]);

  const updateMonthlyRisk = useCallback((month: string, risk: number) => {
    if (!month) return;
    setJournalData(prev => {
      if (!prev) return prev;
      const safeRisk = risk > 0 ? risk : prev.defaultRisk;
      const monthlyRisk = { ...prev.monthlyRisk, [month]: safeRisk };
      // Apply this risk to every trade that falls in the targeted month.
      const updatedTrades = prev.trades.map(t =>
        monthKey(t.date) === month
          ? { ...t, riskAmount: safeRisk, pnl: t.rMultiple * safeRisk }
          : t,
      );
      const next: JournalData = {
        ...prev,
        monthlyRisk,
        trades: updatedTrades,
        stats: calculateStats(updatedTrades, prev.defaultRisk),
      };
      commitJournal(next);
      return next;
    });
  }, [commitJournal]);

  const exportJournal = useCallback(async () => {
    if (!journalData || !password) return;
    const encrypted = await encrypt(JSON.stringify(journalData), password);
    downloadEncryptedFile(encrypted, `trading-journal-${yearRef.current}.enc.json`);
  }, [journalData, password]);

  const lock = useCallback(() => {
    setJournalData(null);
    setEncryptedData(null);
    setIsLocked(true);
    setPassword('');
    resetTransient();
    vaultCacheRef.current.clear();
    setView('onboarding');
  }, [resetTransient]);

  const retryFetch = useCallback(async () => {
    setView('loading');
    vaultCacheRef.current.delete(yearRef.current);
    await loadYear(yearRef.current);
  }, [loadYear]);

  const goToOnboarding = useCallback(() => {
    setError(null);
    setView('onboarding');
  }, []);

  const value = useMemo(() => ({
    selectedYear, setSelectedYear, availableYears,
    journalData, encryptedData, isLocked, isLoading, error, password, view,
    screenshotBaseUrl,
    timeFilter, setTimeFilter, customDateFrom, setCustomDateFrom, customDateTo, setCustomDateTo,
    filteredTrades, filteredStats,
    activeRisk, activeRiskMonth,
    getRiskForMonth: getRiskForMonthCb,
    updateMonthlyRisk,
    setPassword, fetchAndDecrypt, createNewJournal, decryptWithPassword,
    addTrade, updateTrade, deleteTrade, restoreTrade,
    exportJournal, lock, retryFetch, importEncryptedFile, goToOnboarding,
  }), [selectedYear, setSelectedYear, availableYears, journalData, encryptedData,
    isLocked, isLoading, error, password, view, screenshotBaseUrl,
    timeFilter, customDateFrom, customDateTo,
    filteredTrades, filteredStats,
    activeRisk, activeRiskMonth, getRiskForMonthCb, updateMonthlyRisk,
    fetchAndDecrypt, createNewJournal, decryptWithPassword,
    addTrade, updateTrade, deleteTrade, restoreTrade,
    exportJournal, lock, retryFetch, importEncryptedFile, goToOnboarding]);

  return (
    <JournalContext.Provider value={value}>
      {children}
    </JournalContext.Provider>
  );
}

export function useJournal() {
  const ctx = useContext(JournalContext);
  if (!ctx) throw new Error('useJournal must be used within JournalProvider');
  return ctx;
}
