import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useJournal } from '../../context/JournalContext';
import { formatCurrency } from '../../utils/format';
import type { Trade } from '../../types/journal';

export function MobileCalendar() {
  const { journalData, selectedYear } = useJournal();
  const trades = journalData?.trades || [];

  const todayDate = new Date();
  const todayIso = todayDate.toISOString().split('T')[0];
  const initialMonth = todayIso.startsWith(selectedYear) ? Number(todayIso.slice(5, 7)) : 1;
  const [currentMonth] = useState<number>(initialMonth);
  const yearStr = selectedYear;
  const monthStr = String(currentMonth).padStart(2, '0');
  const year = parseInt(yearStr);
  const month = currentMonth;
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const firstDayOfMonth = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const tradesByDate = useMemo(() => {
    const map: Record<string, Trade[]> = {};
    trades.forEach(t => {
      if (!map[t.date]) map[t.date] = [];
      map[t.date].push(t);
    });
    return map;
  }, [trades]);

  const today = todayIso;
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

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

  return (
    <div className="px-4 pb-6">
      <div className="pt-2 pb-3">
        <p className="eyebrow text-emerald-300/70">Trade Calendar</p>
        <h1 className="text-xl font-bold text-white mt-0.5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          {monthNames[month - 1]} {year}
        </h1>
      </div>

      <div className="glass-panel p-4">
        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
            <div key={d} className="text-center eyebrow !text-[9px] py-1">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {blanks.map(i => <div key={`blank-${i}`} />)}
          {days.map(day => {
            const dateStr = `${yearStr}-${monthStr}-${String(day).padStart(2, '0')}`;
            const dayClass = getDayClass(dateStr);
            const dayTrades = tradesByDate[dateStr] || [];
            const pnl = getDayPnl(dateStr);
            const isToday = dateStr === today;

            return (
              <motion.div
                key={day}
                whileTap={{ scale: 0.92 }}
                className={`relative aspect-square rounded-lg flex flex-col items-center justify-center text-center transition-all duration-200
                  ${isToday ? 'ring-1 ring-emerald-400/50' : ''}
                  ${dayClass === 'day-win' ? 'bg-emerald-500/15 border border-emerald-500/25' : ''}
                  ${dayClass === 'day-loss' ? 'bg-rose-500/15 border border-rose-500/25' : ''}
                  ${dayClass === 'day-mixed' ? 'bg-amber-500/10 border border-amber-500/20' : ''}
                  ${!dayClass ? 'bg-white/[0.02] border border-white/[0.04]' : ''}
                `}
              >
                <span className={`text-[11px] font-semibold ${isToday ? 'text-emerald-300' : dayClass ? 'text-white' : 'text-gray-500'}`}>{day}</span>
                {dayTrades.length > 0 && (
                  <>
                    <span className={`text-[8px] font-bold mt-0.5 leading-none ${pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {pnl >= 0 ? '+' : ''}{Math.round(pnl)}
                    </span>
                    <div className="flex gap-0.5 mt-0.5">
                      {dayTrades.slice(0, 3).map((t, i) => (
                        <div key={i} className={`w-1 h-1 rounded-full ${t.outcome === 'Win' ? 'bg-emerald-400' : t.outcome === 'Loss' ? 'bg-rose-400' : 'bg-gray-500'}`} />
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 px-1">
        <LegendItem color="bg-emerald-500/60" label="Win day" />
        <LegendItem color="bg-rose-500/60" label="Loss day" />
        <LegendItem color="bg-amber-500/60" label="Mixed" />
      </div>

      {/* Daily summary list */}
      {Object.keys(tradesByDate).length > 0 && (
        <div className="mt-4 space-y-2">
          <h3 className="eyebrow mb-2">Trading Days</h3>
          {Object.entries(tradesByDate)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([date, dayTrades]) => {
              const dayPnl = dayTrades.reduce((s, t) => s + t.pnl, 0);
              const wins = dayTrades.filter(t => t.outcome === 'Win').length;
              const losses = dayTrades.filter(t => t.outcome === 'Loss').length;
              return (
                <div key={date} className="trade-card-premium p-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-white">{date}</div>
                    <div className="text-[10px] text-gray-500 mt-0.5">{dayTrades.length} trade{dayTrades.length !== 1 ? 's' : ''} · {wins}W {losses}L</div>
                  </div>
                  <div className={`text-sm font-bold font-mono ${dayPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {formatCurrency(dayPnl)}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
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
