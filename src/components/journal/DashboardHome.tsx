import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, BarChart3, Plus, List, Zap, Award, CalendarDays } from 'lucide-react';
import { useJournal } from '../../context/JournalContext';
import { useIsMobile } from '../../hooks/useIsMobile';
import { useCountUp } from '../../hooks/useCountUp';
import { formatCurrency, formatCompact } from '../../utils/format';
import { GlassCard } from '../ui/GlassCard';
import { PairLogo } from '../ui/PairLogo';
import { EMOTION_EMOJIS } from '../../types/journal';
import type { Emotion } from '../../types/journal';

interface DashboardHomeProps {
  onNavigateToTrades?: () => void;
  onNavigateToAnalytics?: () => void;
  onNavigateToCalendar?: () => void;
}

export function DashboardHome({ onNavigateToTrades, onNavigateToAnalytics, onNavigateToCalendar }: DashboardHomeProps) {
  const { journalData, filteredStats, selectedYear } = useJournal();
  const isMobile = useIsMobile();
  const stats = filteredStats?.stats;
  const trades = journalData?.trades || [];
  const recentTrades = [...trades].sort((a, b) => b.date.localeCompare(a.date)).slice(0, isMobile ? 5 : 8);

  const profitPositive = (stats?.netProfit ?? 0) >= 0;
  const netRPositive = (stats?.netR ?? 0) >= 0;

  const monthLabel = `Vault ${selectedYear}`;

  if (isMobile) {
    return (
      <div className="px-4 pb-6 space-y-4">
        <div className="pt-2 pb-1">
          <p className="eyebrow text-emerald-300/70">{monthLabel}</p>
          <h1 className="text-xl font-bold text-white mt-0.5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Overview</h1>
        </div>

        {stats && stats.totalTrades > 0 ? (
          <HeroPnlCard stats={stats} profitPositive={profitPositive} netRPositive={netRPositive} />
        ) : (
          <GlassCard className="p-6 text-center">
            <div className="relative w-16 h-16 mx-auto mb-4">
              <div className="absolute inset-0 bg-emerald-500/10 blur-xl rounded-2xl" />
              <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] border border-white/[0.08] flex items-center justify-center">
                <BarChart3 size={28} className="text-gray-500" strokeWidth={1.5} />
              </div>
            </div>
            <p className="text-sm text-gray-300 font-medium">No trades yet</p>
            <p className="text-xs text-gray-600 mt-1">Tap the Trades tab to log your first trade</p>
          </GlassCard>
        )}

        <div className="grid grid-cols-2 gap-3">
          <QuickAction icon={<Plus size={18} className="text-emerald-300" />} label="New Trade" sub="Log a trade" color="emerald" onClick={() => onNavigateToTrades?.()} />
          <QuickAction icon={<BarChart3 size={18} className="text-cyan-300" />} label="Analytics" sub="View stats" color="cyan" onClick={() => onNavigateToAnalytics?.()} />
        </div>

        {stats && stats.totalTrades > 0 && (
          <div className="grid grid-cols-2 gap-3">
            <StatTile icon={<Award size={14} className="text-emerald-300" />} label="Win Streak" value={String(stats.consecutiveWins)} tone="emerald" />
            <StatTile icon={<Zap size={14} className="text-cyan-300" />} label="Profit Factor" value={stats.profitFactor === Infinity ? 'Perfect' : stats.profitFactor.toFixed(2)} tone="cyan" />
            <StatTile icon={<TrendingUp size={14} className="text-emerald-300" />} label="Avg Win" value={`${stats.averageWin.toFixed(2)}R`} tone="emerald" />
            <StatTile icon={<TrendingDown size={14} className="text-rose-300" />} label="Avg Loss" value={`${stats.averageLoss.toFixed(2)}R`} tone="rose" />
          </div>
        )}

        {recentTrades.length > 0 && (
          <RecentTradesList trades={recentTrades} onViewAll={onNavigateToTrades} />
        )}
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <h2 className="text-2xl font-bold text-white tracking-tight" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
          Dashboard
        </h2>
        <p className="text-xs text-gray-500 mt-0.5 uppercase tracking-wider font-semibold">
          {monthLabel} · <span className="text-emerald-400">{stats?.totalTrades || 0}</span> trades
        </p>
      </motion.div>

      {stats && stats.totalTrades > 0 ? (
        <>
          {/* Hero P&L */}
          <HeroPnlCard stats={stats} profitPositive={profitPositive} netRPositive={netRPositive} />
        </>
      ) : (
        <GlassCard className="p-10 text-center">
          <div className="relative w-20 h-20 mx-auto mb-5">
            <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-2xl" />
            <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] border border-white/[0.08] flex items-center justify-center">
              <BarChart3 size={36} className="text-gray-500" strokeWidth={1.5} />
            </div>
          </div>
          <p className="text-base text-gray-300 font-medium">No trades yet</p>
          <p className="text-sm text-gray-600 mt-1">Go to the Trades tab to log your first trade</p>
        </GlassCard>
      )}

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.2, 0.7, 0.2, 1] }}
          className="grid grid-cols-3 gap-4"
        >
          <QuickAction icon={<Plus size={20} className="text-emerald-300" />} label="New Trade" sub="Log a trade" color="emerald" onClick={() => onNavigateToTrades?.()} />
          <QuickAction icon={<BarChart3 size={20} className="text-cyan-300" />} label="Analytics" sub="View stats" color="cyan" onClick={() => onNavigateToAnalytics?.()} />
          <QuickAction icon={<CalendarDays size={20} className="text-amber-300" />} label="Calendar" sub="Trade calendar" color="amber" onClick={() => onNavigateToCalendar?.()} />
        </motion.div>

      {/* Stats grid */}
      {stats && stats.totalTrades > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
          className="grid grid-cols-4 gap-4"
        >
          <StatTile icon={<Award size={14} className="text-emerald-300" />} label="Win Streak" value={String(stats.consecutiveWins)} tone="emerald" />
          <StatTile icon={<Zap size={14} className="text-cyan-300" />} label="Profit Factor" value={stats.profitFactor === Infinity ? 'Perfect' : stats.profitFactor.toFixed(2)} tone="cyan" />
          <StatTile icon={<TrendingUp size={14} className="text-emerald-300" />} label="Avg Win" value={`${stats.averageWin.toFixed(2)}R`} tone="emerald" />
          <StatTile icon={<TrendingDown size={14} className="text-rose-300" />} label="Avg Loss" value={`${stats.averageLoss.toFixed(2)}R`} tone="rose" />
        </motion.div>
      )}
        
      {/* Recent trades */}
      {recentTrades.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <RecentTradesList trades={recentTrades} onViewAll={onNavigateToTrades} />
        </motion.div>
      )}
    </div>
  );
}

function HeroPnlCard({ stats, profitPositive, netRPositive }: { stats: any; profitPositive: boolean; netRPositive: boolean }) {
  const isMobile = useIsMobile();
  const animatedProfit = useCountUp(Math.abs(stats.netProfit), 1000);
  const animatedWinRate = useCountUp(stats.winRate, 800);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
      className={`relative hero-card ${profitPositive ? '' : 'negative'} overflow-hidden`}
      style={isMobile ? undefined : { padding: '28px' }}
    >
      <div className={`absolute inset-0 pointer-events-none ${profitPositive ? 'hero-glow-mobile' : 'hero-glow-mobile negative'}`} />
      <div className="relative" style={isMobile ? { padding: '20px' } : undefined}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="eyebrow mb-1">Net P&L</p>
            <div className={`font-bold leading-none ${profitPositive ? 'hero-profit' : 'hero-profit-negative'}`} style={{ fontFamily: 'Space Grotesk, sans-serif', fontVariantNumeric: 'tabular-nums', fontSize: isMobile ? '36px' : '44px' }}>
              {profitPositive ? '+' : '-'}${formatCompact(animatedProfit)}
            </div>
          </div>
          <div className={`px-2.5 py-1 rounded-lg text-xs font-bold ${netRPositive ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' : 'bg-rose-500/15 text-rose-300 border border-rose-500/25'}`}>
            {netRPositive ? '+' : ''}{stats.netR.toFixed(2)}R
          </div>
        </div>

        <div className={`grid gap-2 mt-4 pt-4 border-t border-white/[0.06] ${isMobile ? 'grid-cols-3' : 'grid-cols-5'}`}>
          <MiniStat label="Win Rate" value={`${animatedWinRate.toFixed(0)}%`} tone="emerald" />
          <MiniStat label="Trades" value={String(stats.totalTrades)} />
          <MiniStat label="Expectancy" value={`${stats.expectancy.toFixed(2)}R`} tone={stats.expectancy >= 0 ? 'emerald' : 'rose'} />
          {!isMobile && <MiniStat label="Profit Factor" value={stats.profitFactor === Infinity ? 'Perfect' : stats.profitFactor.toFixed(2)} tone="cyan" />}
          {!isMobile && <MiniStat label="Avg R" value={`${stats.averageRR.toFixed(2)}R`} tone={stats.averageRR >= 0 ? 'emerald' : 'rose'} />}
        </div>
      </div>
    </motion.div>
  );
}

function RecentTradesList({ trades, onViewAll }: { trades: any[]; onViewAll?: () => void }) {
  const isMobile = useIsMobile();

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className={`font-semibold text-gray-200 ${isMobile ? 'text-sm' : 'text-base'}`} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Recent Trades</h2>
        {onViewAll && (
          <button onClick={onViewAll} className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 hover:text-emerald-300 transition-colors">
            View all <List size={11} />
          </button>
        )}
      </div>
      <div className="space-y-2">
        {trades.map((trade, i) => (
          <motion.div
            key={trade.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="trade-card-premium p-3.5 flex items-center gap-3">
              <PairLogo pair={trade.pair} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-white ${isMobile ? 'text-sm' : 'text-[15px]'}`} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{trade.pair}</span>
                  <span className="text-base leading-none">{EMOTION_EMOJIS[trade.emotion as Emotion]}</span>
                </div>
                <div className="text-[10px] text-gray-500 mt-0.5">{trade.date} · {trade.session}</div>
              </div>
              <div className="text-right shrink-0">
                <div className={`text-sm font-bold font-mono ${trade.pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                  {formatCurrency(trade.pnl)}
                </div>
                <div className={`text-[10px] font-mono ${trade.rMultiple >= 0 ? 'text-emerald-400/60' : 'text-rose-400/60'}`}>
                  {trade.rMultiple >= 0 ? '+' : ''}{trade.rMultiple.toFixed(2)}R
                </div>
              </div>
              <div className={`w-1.5 h-8 rounded-full shrink-0 transition-all duration-200 ${trade.outcome === 'Win' ? 'bg-emerald-400' : trade.outcome === 'Loss' ? 'bg-rose-400' : 'bg-gray-600'}`} style={{ boxShadow: trade.outcome === 'Win' ? '0 0 8px rgba(16,185,129,0.7)' : trade.outcome === 'Loss' ? '0 0 8px rgba(244,63,94,0.7)' : 'none' }} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: 'emerald' | 'rose' | 'cyan' }) {
  const colorClass = tone === 'emerald' ? 'text-emerald-300' : tone === 'rose' ? 'text-rose-300' : tone === 'cyan' ? 'text-cyan-300' : 'text-white';
  return (
    <div className="text-center animate-count-up">
      <div className={`text-base font-bold ${colorClass}`} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{value}</div>
      <div className="eyebrow !text-[9px] mt-0.5">{label}</div>
    </div>
  );
}

function StatTile({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone?: 'emerald' | 'rose' | 'cyan' }) {
  const colorClass = tone === 'emerald' ? 'text-emerald-300' : tone === 'rose' ? 'text-rose-300' : tone === 'cyan' ? 'text-cyan-300' : 'text-white';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
      className="stat-tile-premium p-3.5"
    >
      <div className="flex items-center gap-1.5 mb-1.5">{icon}<span className="eyebrow !text-[9px]">{label}</span></div>
      <div className={`text-lg font-bold ${colorClass}`} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{value}</div>
    </motion.div>
  );
}

function QuickAction({ icon, label, sub, color, onClick }: { icon: React.ReactNode; label: string; sub: string; color: 'emerald' | 'cyan' | 'amber'; onClick: () => void }) {
  const borderColor = color === 'emerald' ? 'rgba(16,185,129,0.25)' : color === 'cyan' ? 'rgba(34,211,238,0.25)' : 'rgba(251,191,36,0.25)';
  const bgColor = color === 'emerald' ? 'rgba(16,185,129,0.07)' : color === 'cyan' ? 'rgba(34,211,238,0.07)' : 'rgba(251,191,36,0.07)';
  const hoverBorder = color === 'emerald' ? 'rgba(16,185,129,0.4)' : color === 'cyan' ? 'rgba(34,211,238,0.4)' : 'rgba(251,191,36,0.4)';
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className="quick-action-premium p-4 text-left w-full"
      style={{ borderColor, background: `linear-gradient(180deg, ${bgColor}, transparent)` }}
      onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => (e.currentTarget.style.borderColor = hoverBorder)}
      onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => (e.currentTarget.style.borderColor = borderColor)}
    >
      <div className="mb-2">{icon}</div>
      <div className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{label}</div>
      <div className="text-[10px] text-gray-500 mt-0.5">{sub}</div>
    </motion.button>
  );
}
