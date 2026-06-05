import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, BarChart3, Plus, List, Zap, Award } from 'lucide-react';
import { useJournal } from '../../context/JournalContext';
import { formatCurrency, formatCompact } from '../../utils/format';
import { GlassCard } from '../ui/GlassCard';
import { PairLogo } from '../ui/PairLogo';
import { EMOTION_EMOJIS } from '../../types/journal';
import type { MobileTab } from '../layout/BottomNav';
import type { Emotion } from '../../types/journal';

interface MobileDashboardHomeProps {
  onNavigate?: (tab: MobileTab) => void;
}

export function MobileDashboardHome({ onNavigate }: MobileDashboardHomeProps) {
  const { journalData, filteredStats, selectedYear } = useJournal();
  const stats = filteredStats?.stats;
  const trades = journalData?.trades || [];
  const recentTrades = [...trades].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const profitPositive = (stats?.netProfit ?? 0) >= 0;
  const netRPositive = (stats?.netR ?? 0) >= 0;

  const monthLabel = `Vault ${selectedYear}`;

  return (
    <div className="px-4 pb-6 space-y-4">
      {/* Month heading */}
      <div className="pt-2 pb-1">
        <p className="eyebrow text-emerald-300/70">{monthLabel}</p>
        <h1 className="text-xl font-bold text-white mt-0.5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          Overview
        </h1>
      </div>

      {/* Hero P&L card */}
      {stats && stats.totalTrades > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
          className={`relative hero-card ${profitPositive ? '' : 'negative'} overflow-hidden p-5`}
        >
          <div className={`absolute inset-0 pointer-events-none ${profitPositive ? 'hero-glow-mobile' : 'hero-glow-mobile negative'}`} />
          <div className="relative">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="eyebrow mb-1">Net P&L</p>
                <div className={`text-4xl font-bold leading-none ${profitPositive ? 'hero-profit' : 'hero-profit-negative'}`} style={{ fontFamily: 'Space Grotesk, sans-serif', fontVariantNumeric: 'tabular-nums' }}>
                  {profitPositive ? '+' : '-'}${formatCompact(Math.abs(stats.netProfit))}
                </div>
              </div>
              <div className={`px-2.5 py-1 rounded-lg text-xs font-bold ${netRPositive ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' : 'bg-rose-500/15 text-rose-300 border border-rose-500/25'}`}>
                {netRPositive ? '+' : ''}{stats.netR.toFixed(2)}R
              </div>
            </div>

            {/* Quick stats row */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/[0.06]">
              <MiniStat label="Win Rate" value={`${stats.winRate.toFixed(0)}%`} tone="emerald" />
              <MiniStat label="Trades" value={String(stats.totalTrades)} />
              <MiniStat label="Expectancy" value={`${stats.expectancy.toFixed(2)}R`} tone={stats.expectancy >= 0 ? 'emerald' : 'rose'} />
            </div>
          </div>
        </motion.div>
      ) : (
        <GlassCard className="p-5 text-center">
          <BarChart3 size={32} className="mx-auto text-gray-700 mb-3" strokeWidth={1.5} />
          <p className="text-sm text-gray-400 font-medium">No trades yet</p>
          <p className="text-xs text-gray-600 mt-1">Tap the Trades tab to log your first trade</p>
        </GlassCard>
      )}

      {/* Quick action buttons */}
      <div className="grid grid-cols-2 gap-3">
        <QuickAction
          icon={<Plus size={18} className="text-emerald-300" />}
          label="New Trade"
          sub="Log a trade"
          color="emerald"
          onClick={() => onNavigate?.('trades')}
        />
        <QuickAction
          icon={<BarChart3 size={18} className="text-cyan-300" />}
          label="Analytics"
          sub="View stats"
          color="cyan"
          onClick={() => onNavigate?.('analytics')}
        />
      </div>

      {/* Stats tiles row */}
      {stats && stats.totalTrades > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <StatTile
            icon={<Award size={14} className="text-emerald-300" />}
            label="Win Streak"
            value={String(stats.consecutiveWins)}
            tone="emerald"
          />
          <StatTile
            icon={<Zap size={14} className="text-cyan-300" />}
            label="Profit Factor"
            value={stats.profitFactor === Infinity ? 'Perfect' : stats.profitFactor.toFixed(2)}
            tone="cyan"
          />
          <StatTile
            icon={<TrendingUp size={14} className="text-emerald-300" />}
            label="Avg Win"
            value={`${stats.averageWin.toFixed(2)}R`}
            tone="emerald"
          />
          <StatTile
            icon={<TrendingDown size={14} className="text-rose-300" />}
            label="Avg Loss"
            value={`${stats.averageLoss.toFixed(2)}R`}
            tone="rose"
          />
        </div>
      )}

      {/* Recent trades */}
      {recentTrades.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-200" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Recent Trades</h2>
            <button
              onClick={() => onNavigate?.('trades')}
              className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1"
            >
              View all <List size={11} />
            </button>
          </div>
          <div className="space-y-2">
            {recentTrades.map((trade, i) => (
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
                      <span className="text-sm font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{trade.pair}</span>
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
                  <div className={`w-1.5 h-8 rounded-full shrink-0 ${trade.outcome === 'Win' ? 'bg-emerald-400' : trade.outcome === 'Loss' ? 'bg-rose-400' : 'bg-gray-600'}`} style={{ boxShadow: trade.outcome === 'Win' ? '0 0 8px rgba(16,185,129,0.7)' : trade.outcome === 'Loss' ? '0 0 8px rgba(244,63,94,0.7)' : 'none' }} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: 'emerald' | 'rose' }) {
  const colorClass = tone === 'emerald' ? 'text-emerald-300' : tone === 'rose' ? 'text-rose-300' : 'text-white';
  return (
    <div className="text-center">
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

function QuickAction({ icon, label, sub, color, onClick }: { icon: React.ReactNode; label: string; sub: string; color: 'emerald' | 'cyan'; onClick: () => void }) {
  const borderColor = color === 'emerald' ? 'rgba(16,185,129,0.25)' : 'rgba(34,211,238,0.25)';
  const bgColor = color === 'emerald' ? 'rgba(16,185,129,0.07)' : 'rgba(34,211,238,0.07)';
  const hoverBorder = color === 'emerald' ? 'rgba(16,185,129,0.4)' : 'rgba(34,211,238,0.4)';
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
