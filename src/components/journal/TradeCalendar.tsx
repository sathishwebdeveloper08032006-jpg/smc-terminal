import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useJournal } from '../../context/JournalContext';
import { useIsMobile } from '../../hooks/useIsMobile';
import { formatCurrency } from '../../utils/format';
import { GlassCard } from '../ui/GlassCard';
import { PairLogo } from '../ui/PairLogo';
import { EMOTION_EMOJIS } from '../../types/journal';
import type { Trade, Emotion } from '../../types/journal';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_HEADERS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const DAY_HEADERS_FULL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function lastDayOfMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}
function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export function TradeCalendar() {
  const {
    journalData,
    selectedYear,
    setTimeFilter,
    setCustomDateFrom,
    setCustomDateTo,
  } = useJournal();
  const isMobile = useIsMobile();
  const trades = journalData?.trades || [];

  const todayDate = new Date();
  const todayIso = todayDate.toISOString().split('T')[0];
  const initialMonth = todayIso.startsWith(selectedYear) ? Number(todayIso.slice(5, 7)) : 1;
  const [currentMonth, setCurrentMonth] = useState<number>(initialMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // When year switches, reset month to current (if in year) or January
  useEffect(() => {
    const m = todayIso.startsWith(selectedYear) ? Number(todayIso.slice(5, 7)) : 1;
    setCurrentMonth(m);
    setSelectedDate(null);
  }, [selectedYear, todayIso]);

  const year = parseInt(selectedYear);
  const month = currentMonth;
  const yearStr = selectedYear;
  const monthStr = pad2(month);
  const monthPrefix = `${yearStr}-${monthStr}`;

  // Sync month with global filters → custom range for the visible month
  useEffect(() => {
    const start = `${monthPrefix}-01`;
    const end = `${monthPrefix}-${pad2(lastDayOfMonth(year, month))}`;

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    if (month === currentMonth && year === currentYear) {
      setTimeFilter("month");
    } else {
      setTimeFilter("custom");
      setCustomDateFrom(start);
      setCustomDateTo(end);
    }
  }, [monthPrefix, year, month, setTimeFilter, setCustomDateFrom, setCustomDateTo]);

  const goPrevMonth = () => {
    setSelectedDate(null);
    setCurrentMonth(m => (m <= 1 ? 12 : m - 1));
  };
  const goNextMonth = () => {
    setSelectedDate(null);
    setCurrentMonth(m => (m >= 12 ? 1 : m + 1));
  };

  // Group ALL yearly trades by month → then by date for the visible month
  const tradesByMonth = useMemo(() => {
    const map: Record<string, Trade[]> = {};
    trades.forEach(t => {
      const key = (t.date || '').slice(0, 7);
      if (!key) return;
      (map[key] ||= []).push(t);
    });
    return map;
  }, [trades]);

  const monthTrades = tradesByMonth[monthPrefix] || [];

  const tradesByDate = useMemo(() => {
    const map: Record<string, Trade[]> = {};
    monthTrades.forEach(t => {
      (map[t.date] ||= []).push(t);
    });
    return map;
  }, [monthTrades]);

  const firstDayOfMonth = new Date(year, month - 1, 1).getDay();
  const daysInMonth = lastDayOfMonth(year, month);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const selectedDayTrades = selectedDate ? tradesByDate[selectedDate] || [] : [];

  const getDayClass = (dateStr: string) => {
    const dayTrades = tradesByDate[dateStr] || [];
    if (!dayTrades.length) return '';
    const hasWin = dayTrades.some(t => t.outcome === 'Win');
    const hasLoss = dayTrades.some(t => t.outcome === 'Loss');
    if (hasWin && !hasLoss) return 'day-win';
    if (hasLoss && !hasWin) return 'day-loss';
    return 'day-mixed';
  };

  const getDayPnl = (dateStr: string) => {
    const dayTrades = tradesByDate[dateStr] || [];
    return dayTrades.reduce((sum, t) => sum + t.pnl, 0);
  };

  const totalMonthPnl = monthTrades.reduce((s, t) => s + t.pnl, 0);
  const tradingDays = Object.keys(tradesByDate).length;
  const winDays = Object.values(tradesByDate).filter(ts => ts.some(t => t.outcome === 'Win') && !ts.some(t => t.outcome === 'Loss')).length;
  const lossDays = Object.values(tradesByDate).filter(ts => ts.some(t => t.outcome === 'Loss') && !ts.some(t => t.outcome === 'Win')).length;

  const MonthSwitcher = ({ compact = false }: { compact?: boolean }) => (
    <div className="flex items-center gap-2">
      <button
        onClick={goPrevMonth}
        className="h-8 w-8 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.12] flex items-center justify-center text-gray-300 hover:text-white transition-all"
        aria-label="Previous month"
      >
        <ChevronLeft size={15} />
      </button>
      <select
        value={month}
        onChange={(e) => {
          setSelectedDate(null);
          setCurrentMonth(Number(e.target.value));
        }}
        className={`h-8 ${compact ? 'min-w-[120px]' : 'min-w-[140px]'} rounded-lg bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] px-3 text-xs font-semibold text-white outline-none cursor-pointer transition-all`}
        style={{ fontFamily: 'Space Grotesk, sans-serif' }}
      >
        {MONTH_NAMES.map((name, i) => (
          <option key={name} value={i + 1} className="bg-[#0a0a0a] text-white">
            {name} {year}
          </option>
        ))}
      </select>
      <button
        onClick={goNextMonth}
        className="h-8 w-8 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.12] flex items-center justify-center text-gray-300 hover:text-white transition-all"
        aria-label="Next month"
      >
        <ChevronRight size={15} />
      </button>
    </div>
  );

  if (isMobile) {
    return (
      <div className="px-4 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
          className="pt-2 pb-3 flex items-end justify-between gap-3"
        >
          <div>
            <p className="eyebrow text-emerald-300/70">Trade Calendar</p>
            <h1 className="text-xl font-bold text-white mt-0.5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              {MONTH_NAMES[month - 1]} {year}
            </h1>
          </div>
          <MonthSwitcher compact />
        </motion.div>

        <motion.div
          key={monthPrefix}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.2, 0.7, 0.2, 1] }}
          className="glass-panel p-4"
        >
          <div className="grid grid-cols-7 mb-2">
            {DAY_HEADERS_SHORT.map(d => (
              <div key={d} className="text-center eyebrow !text-[9px] py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {blanks.map(i => <div key={`blank-${i}`} />)}
            {days.map((day, i) => {
              const dateStr = `${monthPrefix}-${pad2(day)}`;
              return (
                <CalendarDay
                  key={day}
                  day={day}
                  dateStr={dateStr}
                  isToday={todayIso === dateStr}
                  dayClass={getDayClass(dateStr)}
                  pnl={getDayPnl(dateStr)}
                  tradeCount={(tradesByDate[dateStr] || []).length}
                  trades={tradesByDate[dateStr] || []}
                  isSelected={selectedDate === dateStr}
                  onSelect={setSelectedDate}
                  isMobile
                  index={i}
                />
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-4 mt-3 px-1"
        >
          <LegendItem color="bg-emerald-500/60" label="Win day" />
          <LegendItem color="bg-rose-500/60" label="Loss day" />
          <LegendItem color="bg-amber-500/60" label="Mixed" />
        </motion.div>

        {/* Month stats */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.35 }}
          className="grid grid-cols-3 gap-2 mt-4"
        >
          <div className="glass-panel p-3">
            <p className="eyebrow !text-[9px] mb-1">P&L</p>
            <p className={`text-sm font-bold font-mono ${totalMonthPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{formatCurrency(totalMonthPnl)}</p>
          </div>
          <div className="glass-panel p-3">
            <p className="eyebrow !text-[9px] mb-1">Win days</p>
            <p className="text-sm font-bold text-emerald-300">{winDays}</p>
          </div>
          <div className="glass-panel p-3">
            <p className="eyebrow !text-[9px] mb-1">Loss days</p>
            <p className="text-sm font-bold text-rose-300">{lossDays}</p>
          </div>
        </motion.div>

        {/* Selected day detail */}
        <AnimatePresence mode="wait">
          {selectedDate && selectedDayTrades.length > 0 && (
            <motion.div
              key={selectedDate}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ type: 'spring', damping: 24, stiffness: 280 }}
              className="mt-4"
            >
              <DayDetail date={selectedDate} trades={selectedDayTrades} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Trading days summary */}
        {tradingDays > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            className="mt-4 space-y-2"
          >
            <h3 className="eyebrow mb-2">Trading Days · {MONTH_NAMES[month - 1]}</h3>
            {Object.entries(tradesByDate)
              .sort(([a], [b]) => b.localeCompare(a))
              .map(([date, dayTrades]) => {
                const dayPnl = dayTrades.reduce((s, t) => s + t.pnl, 0);
                const wins = dayTrades.filter(t => t.outcome === 'Win').length;
                const losses = dayTrades.filter(t => t.outcome === 'Loss').length;
                return (
                  <motion.div
                    key={date}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
                    onClick={() => setSelectedDate(date)}
                    className="trade-card-premium p-3.5 flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{date}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{dayTrades.length} trade{dayTrades.length !== 1 ? 's' : ''} · {wins}W {losses}L</div>
                    </div>
                    <div className={`text-sm font-bold font-mono ${dayPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {formatCurrency(dayPnl)}
                    </div>
                  </motion.div>
                );
              })}
          </motion.div>
        )}
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="space-y-6">
      {/* Header + month switcher */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
        className="flex items-end justify-between gap-4 flex-wrap"
      >
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
            Trade Calendar
          </h2>
          <p className="text-xs text-gray-500 mt-0.5 uppercase tracking-wider font-semibold">
            {MONTH_NAMES[month - 1]} {year} · <span className="text-emerald-400">{tradingDays}</span> trading day{tradingDays !== 1 ? 's' : ''}
          </p>
        </div>
        <MonthSwitcher />
      </motion.div>

      {/* Summary row */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.2, 0.7, 0.2, 1] }}
        className="grid grid-cols-4 gap-3"
      >
        <GlassCard className="p-4 relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl pointer-events-none" style={{ background: totalMonthPnl >= 0 ? 'rgba(16,185,129,0.06)' : 'rgba(244,63,94,0.06)' }} />
          <p className="eyebrow mb-1">Month P&L</p>
          <p className={`text-xl font-bold font-mono ${totalMonthPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            {formatCurrency(totalMonthPnl)}
          </p>
        </GlassCard>
        <GlassCard className="p-4 relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-24 h-24 bg-white/[0.02] rounded-full blur-2xl pointer-events-none" />
          <p className="eyebrow mb-1">Trading Days</p>
          <p className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{tradingDays}</p>
        </GlassCard>
        <GlassCard className="p-4 relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-24 h-24 bg-emerald-500/[0.04] rounded-full blur-2xl pointer-events-none" />
          <p className="eyebrow mb-1">Win Days</p>
          <p className="text-xl font-bold text-emerald-300" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{winDays}</p>
        </GlassCard>
        <GlassCard className="p-4 relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-24 h-24 bg-rose-500/[0.04] rounded-full blur-2xl pointer-events-none" />
          <p className="eyebrow mb-1">Loss Days</p>
          <p className="text-xl font-bold text-rose-300" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{lossDays}</p>
        </GlassCard>
      </motion.div>

      {/* Calendar + detail side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <motion.div
          key={monthPrefix}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
          className="lg:col-span-3"
        >
          <GlassCard className="p-5">
            <div className="grid grid-cols-7 mb-3">
              {DAY_HEADERS_FULL.map(d => (
                <div key={d} className="text-center eyebrow !text-[10px] py-1.5">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {blanks.map(i => <div key={`blank-${i}`} />)}
              {days.map((day, i) => {
                const dateStr = `${monthPrefix}-${pad2(day)}`;
                return (
                  <CalendarDay
                    key={day}
                    day={day}
                    dateStr={dateStr}
                    isToday={todayIso === dateStr}
                    dayClass={getDayClass(dateStr)}
                    pnl={getDayPnl(dateStr)}
                    tradeCount={(tradesByDate[dateStr] || []).length}
                    trades={tradesByDate[dateStr] || []}
                    isSelected={selectedDate === dateStr}
                    onSelect={setSelectedDate}
                    isMobile={false}
                    index={i}
                  />
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-5 mt-4 pt-4 border-t border-white/[0.06]">
              <LegendItem color="bg-emerald-500/60" label="Win day" />
              <LegendItem color="bg-rose-500/60" label="Loss day" />
              <LegendItem color="bg-amber-500/60" label="Mixed" />
              <LegendItem color="bg-white/10" label="No trades" />
            </div>
          </GlassCard>
        </motion.div>

        {/* Day detail panel */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
          className="lg:col-span-2"
        >
          <AnimatePresence mode="wait">
            {selectedDate && selectedDayTrades.length > 0 ? (
              <motion.div
                key={selectedDate}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ type: 'spring', damping: 24, stiffness: 280 }}
              >
                <DayDetail date={selectedDate} trades={selectedDayTrades} />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-panel p-8 text-center"
              >
                <CalendarDays size={32} className="mx-auto text-gray-700 mb-3" strokeWidth={1.5} />
                <p className="text-sm text-gray-500 font-medium">Select a day</p>
                <p className="text-xs text-gray-600 mt-1">Click any trading day on the calendar to view details</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Daily breakdown for the selected month */}
      {tradingDays > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <GlassCard className="p-5">
            <h3 className="text-sm font-semibold text-gray-100 mb-4 flex items-center gap-2">
              <CalendarDays size={14} className="text-emerald-400" />
              Daily Breakdown · {MONTH_NAMES[month - 1]} {year}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    <th className="eyebrow pb-3 pr-4">Date</th>
                    <th className="eyebrow pb-3 pr-4 text-center">Trades</th>
                    <th className="eyebrow pb-3 pr-4 text-center">W/L</th>
                    <th className="eyebrow pb-3 pr-4 text-right">P&L</th>
                    <th className="eyebrow pb-3 text-right">Net R</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(tradesByDate)
                    .sort(([a], [b]) => b.localeCompare(a))
                    .map(([date, dayTrades]) => {
                      const dayPnl = dayTrades.reduce((s, t) => s + t.pnl, 0);
                      const dayR = dayTrades.reduce((s, t) => s + t.rMultiple, 0);
                      const wins = dayTrades.filter(t => t.outcome === 'Win').length;
                      const losses = dayTrades.filter(t => t.outcome === 'Loss').length;
                      return (
                        <tr key={date} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => setSelectedDate(date)}>
                          <td className="py-3 pr-4 text-sm font-semibold text-white">{date}</td>
                          <td className="py-3 pr-4 text-sm text-gray-300 text-center">{dayTrades.length}</td>
                          <td className="py-3 pr-4 text-center">
                            <span className="text-emerald-400 font-semibold">{wins}</span>
                            <span className="text-gray-600 mx-1">/</span>
                            <span className="text-rose-400 font-semibold">{losses}</span>
                          </td>
                          <td className={`py-3 pr-4 text-sm font-bold font-mono text-right ${dayPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                            {formatCurrency(dayPnl)}
                          </td>
                          <td className={`py-3 text-sm font-bold font-mono text-right ${dayR >= 0 ? 'text-emerald-400/70' : 'text-rose-400/70'}`}>
                            {dayR >= 0 ? '+' : ''}{dayR.toFixed(2)}R
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}

interface CalendarDayProps {
  day: number;
  dateStr: string;
  isToday: boolean;
  dayClass: string;
  pnl: number;
  tradeCount: number;
  trades: Trade[];
  isSelected: boolean;
  onSelect: (date: string) => void;
  isMobile: boolean;
  index: number;
}

function CalendarDay({ day, dateStr, isToday, dayClass, pnl, tradeCount, trades, isSelected, onSelect, isMobile, index }: CalendarDayProps) {
  const hasTrades = tradeCount > 0;

  if (isMobile) {
    return (
      <motion.button
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, delay: index * 0.015, ease: [0.2, 0.7, 0.2, 1] }}
        whileTap={{ scale: 0.9 }}
        onClick={() => onSelect(dateStr)}
        className={`relative aspect-square rounded-lg flex flex-col items-center justify-center text-center transition-all
          ${isToday ? 'ring-1 ring-emerald-400/50' : ''}
          ${isSelected ? 'ring-2 ring-emerald-400/70 scale-[1.05] z-10 shadow-[0_0_16px_-4px_rgba(16,185,129,0.3)]' : ''}
          ${dayClass === 'day-win' ? 'bg-emerald-500/15 border border-emerald-500/25' : ''}
          ${dayClass === 'day-loss' ? 'bg-rose-500/15 border border-rose-500/25' : ''}
          ${dayClass === 'day-mixed' ? 'bg-amber-500/10 border border-amber-500/20' : ''}
          ${!dayClass ? 'bg-white/[0.02] border border-white/[0.04]' : ''}
        `}
      >
        <span className={`text-[11px] font-semibold ${isToday ? 'text-emerald-300' : hasTrades ? 'text-white' : 'text-gray-500'}`}>{day}</span>
        {hasTrades && (
          <>
            <span className={`text-[8px] font-bold mt-0.5 leading-none ${pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {pnl >= 0 ? '+' : ''}{Math.round(pnl)}
            </span>
            <div className="flex gap-0.5 mt-0.5">
              {trades.slice(0, 3).map((t, i) => (
                <div key={i} className={`w-1 h-1 rounded-full ${t.outcome === 'Win' ? 'bg-emerald-400' : t.outcome === 'Loss' ? 'bg-rose-400' : 'bg-gray-500'}`} />
              ))}
            </div>
          </>
        )}
      </motion.button>
    );
  }

  // Desktop day cell
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, delay: index * 0.012, ease: [0.2, 0.7, 0.2, 1] }}
      whileHover={{ scale: 1.06 }}
      onClick={() => onSelect(dateStr)}
      className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-center transition-all cursor-pointer
        ${isToday ? 'ring-1 ring-emerald-400/50' : ''}
        ${isSelected ? 'ring-2 ring-emerald-400/70 bg-emerald-500/10 shadow-[0_0_20px_-6px_rgba(16,185,129,0.35)]' : ''}
        ${dayClass === 'day-win' && !isSelected ? 'bg-emerald-500/12 border border-emerald-500/20 hover:bg-emerald-500/20' : ''}
        ${dayClass === 'day-loss' && !isSelected ? 'bg-rose-500/12 border border-rose-500/20 hover:bg-rose-500/20' : ''}
        ${dayClass === 'day-mixed' && !isSelected ? 'bg-amber-500/8 border border-amber-500/15 hover:bg-amber-500/15' : ''}
        ${!dayClass && !isSelected ? 'bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.05]' : ''}
      `}
    >
      <span className={`text-[13px] font-semibold ${isToday ? 'text-emerald-300' : hasTrades ? 'text-white' : 'text-gray-500'}`}>{day}</span>
      {hasTrades && (
        <>
          <span className={`text-[9px] font-bold mt-0.5 leading-none ${pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {pnl >= 0 ? '+' : ''}{Math.round(pnl)}
          </span>
          <div className="flex gap-0.5 mt-0.5">
            {trades.slice(0, 4).map((t, i) => (
              <div key={i} className={`w-1.5 h-1.5 rounded-full ${t.outcome === 'Win' ? 'bg-emerald-400' : t.outcome === 'Loss' ? 'bg-rose-400' : 'bg-gray-500'}`} />
            ))}
          </div>
        </>
      )}
    </motion.button>
  );
}

function DayDetail({ date, trades }: { date: string; trades: Trade[] }) {
  const dayPnl = trades.reduce((s, t) => s + t.pnl, 0);
  const dayR = trades.reduce((s, t) => s + t.rMultiple, 0);
  const wins = trades.filter(t => t.outcome === 'Win').length;
  const losses = trades.filter(t => t.outcome === 'Loss').length;
  const isMobile = useIsMobile();

  return (
    <GlassCard className={isMobile ? 'p-4' : 'p-5'}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="eyebrow text-emerald-300/70">{date}</p>
          <h3 className={`font-bold text-white ${isMobile ? 'text-base' : 'text-lg'}`} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            {trades.length} Trade{trades.length !== 1 ? 's' : ''}
          </h3>
        </div>
        <div className="text-right">
          <div className={`text-lg font-bold font-mono ${dayPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            {formatCurrency(dayPnl)}
          </div>
          <div className={`text-xs font-mono font-semibold ${dayR >= 0 ? 'text-emerald-400/70' : 'text-rose-400/70'}`}>
            {dayR >= 0 ? '+' : ''}{dayR.toFixed(2)}R
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <span className="chip-base chip-emerald">{wins}W</span>
        <span className="chip-base chip-rose">{losses}L</span>
      </div>

      <div className="space-y-2">
        {trades.map((trade, i) => (
          <motion.div
            key={trade.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: i * 0.06, ease: [0.2, 0.7, 0.2, 1] }}
            className="trade-card-premium p-3 flex items-center gap-3"
          >
            <PairLogo pair={trade.pair} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{trade.pair}</span>
                <span className="text-sm leading-none">{EMOTION_EMOJIS[trade.emotion as Emotion]}</span>
              </div>
              <div className="text-[10px] text-gray-500 mt-0.5">
                {trade.session} · {trade.timeframe} · <span className={trade.direction === 'Buy' ? 'text-emerald-400/70' : 'text-rose-400/70'}>{trade.direction}</span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className={`text-sm font-bold font-mono ${trade.pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {formatCurrency(trade.pnl)}
              </div>
              <div className={`text-[10px] font-mono ${trade.rMultiple >= 0 ? 'text-emerald-400/60' : 'text-rose-400/60'}`}>
                {trade.rMultiple >= 0 ? '+' : ''}{trade.rMultiple.toFixed(2)}R
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2.5 h-2.5 rounded ${color}`} />
      <span className="text-[10px] text-gray-500">{label}</span>
    </div>
  );
}
