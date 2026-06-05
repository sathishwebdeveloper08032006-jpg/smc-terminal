import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Target, BarChart3, Activity, Award,
  AlertTriangle, Flame, ArrowUpRight, ArrowDownRight,
  Gauge, Layers, Repeat
} from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';
import { useJournal } from '../../context/JournalContext';
import { useCountUp } from '../../hooks/useCountUp';
import { formatCompact } from '../../utils/format';
import { EMOTION_EMOJIS } from '../../types/journal';
import type { Emotion } from '../../types/journal';
import {
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  ComposedChart, Line, ScatterChart, Scatter, RadialBarChart, RadialBar,
  ReferenceLine
} from 'recharts';



const premiumTooltip = {
  contentStyle: {
    background: 'rgba(10, 12, 20, 0.95)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    fontSize: '11px',
    backdropFilter: 'blur(20px)',
    boxShadow: '0 24px 64px -20px rgba(0,0,0,0.9), 0 0 0 1px rgba(16,185,129,0.06)',
    padding: '10px 14px',
  },
  labelStyle: { color: 'rgba(255,255,255,0.5)', fontSize: '10px', textTransform: 'uppercase' as const, letterSpacing: '0.08em', marginBottom: 4 },
  itemStyle: { color: '#e5e7eb', fontFamily: 'Space Grotesk, sans-serif' },
  cursor: { fill: 'rgba(16, 185, 129, 0.06)' },
};

const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function StatsDashboard() {
  const { filteredStats, timeFilter } = useJournal();
  const stats = filteredStats?.stats;
  const trades = filteredStats?.trades || [];

  const animatedProfit = useCountUp(stats?.netProfit || 0);
  const animatedNetR = useCountUp(stats?.netR || 0);
  const animatedWinRate = useCountUp(stats?.winRate || 0);

  if (!stats || stats.totalTrades === 0) {
    return (
      <div className="px-4 pb-6 md:p-0">
        <GlassCard className="p-16 text-center">
          <div className="relative w-20 h-20 mx-auto mb-5">
            <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-2xl" />
            <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] border border-white/[0.08] flex items-center justify-center">
              <BarChart3 size={36} className="text-gray-500" strokeWidth={1.5} />
            </div>
          </div>
          <p className="text-gray-300 text-base font-medium">No analytics available yet</p>
          <p className="text-gray-500 text-sm mt-1">Add trades to populate your institutional dashboard.</p>
          {timeFilter !== 'all' && <p className="text-gray-600 text-xs mt-3">Try changing the time filter to see more data.</p>}
        </GlassCard>
      </div>
    );
  }

  const profitPositive = stats.netProfit >= 0;
  const netRPositive = stats.netR >= 0;

  const sessionChartData = Object.entries(stats.sessionPerformance).map(([name, data]) => ({
    name, winRate: Number(data.winRate.toFixed(1)), netR: Number(data.netR.toFixed(2)), trades: data.trades,
  }));

  const pairChartData = Object.entries(stats.pairPerformance)
    .sort((a, b) => b[1].netR - a[1].netR)
    .slice(0, 10)
    .map(([name, data]) => ({ name, netR: Number(data.netR.toFixed(2)), winRate: Number(data.winRate.toFixed(1)), trades: data.trades }));

  const outcomeData = [
    { name: 'Win', value: stats.wins, color: '#10b981' },
    { name: 'Loss', value: stats.losses, color: '#f43f5e' },
    { name: 'BE', value: stats.breakevens, color: '#64748b' },
  ];

  const rMultipleDistribution = useMemo(() => {
    const buckets: Record<string, number> = {};
    trades.forEach(t => {
      const r = t.rMultiple;
      let bucket: string;
      if (r <= -2) bucket = '<-2R';
      else if (r <= -1) bucket = '-2:-1';
      else if (r < 0) bucket = '-1:0';
      else if (r === 0) bucket = '0R';
      else if (r <= 1) bucket = '0:1';
      else if (r <= 2) bucket = '1:2';
      else if (r <= 3) bucket = '2:3';
      else bucket = '>3R';
      buckets[bucket] = (buckets[bucket] || 0) + 1;
    });
    return Object.entries(buckets).map(([name, count]) => ({ name, count }));
  }, [trades]);

  const emotionChartData = Object.entries(stats.emotionAnalysis).map(([name, data]) => ({
    name: `${EMOTION_EMOJIS[name as Emotion] || ''} ${name}`,
    count: data.count, winRate: Number(data.winRate.toFixed(1)), avgR: Number(data.avgR.toFixed(2)),
  }));

  const directionChartData = Object.entries(stats.directionPerformance).map(([name, data]) => ({
    name, winRate: Number(data.winRate.toFixed(1)), netR: Number(data.netR.toFixed(2)), trades: data.trades,
  }));

  // Day of week chart data
  const dowChartData = useMemo(() => {
    const dayMap: Record<string, number> = { Monday: 0, Tuesday: 1, Wednesday: 2, Thursday: 3, Friday: 4, Saturday: 5, Sunday: 6 };
    return Object.entries(stats.dayOfWeekPerformance)
      .map(([name, data]) => ({ name: DAYS_SHORT[dayMap[name]] || name, winRate: Number(data.winRate.toFixed(1)), netR: Number(data.netR.toFixed(2)), trades: data.trades, sort: dayMap[name] ?? 99 }))
      .sort((a, b) => a.sort - b.sort);
  }, [stats.dayOfWeekPerformance]);

  // Monthly PnL
  const monthlyChartData = useMemo(() => {
    return stats.monthlyPnl.map(m => ({
      name: m.month.slice(2),
      pnl: Number(m.pnl.toFixed(2)),
      trades: m.trades,
    }));
  }, [stats.monthlyPnl]);

  // Streak visual data
  const streakVisual = useMemo(() => {
    const { winStreaks, lossStreaks } = stats.streakAnalysis;
    const maxLen = Math.max(...winStreaks, ...lossStreaks, 1);
    const bins = Array.from({ length: maxLen + 1 }, (_, i) => ({
      length: i + 1,
      wins: winStreaks.filter(s => s === i + 1).length,
      losses: lossStreaks.filter(s => s === i + 1).length,
    }));
    return bins.filter(b => b.wins > 0 || b.losses > 0);
  }, [stats.streakAnalysis]);

  // R:R scatter
  const rrScatter = useMemo(() => {
    return trades.map((t, i) => ({
      x: i + 1,
      y: t.rMultiple,
      outcome: t.outcome,
    }));
  }, [trades]);

  // Risk score gauge
  const riskScore = useMemo(() => {
    let score = 50;
    if (stats.profitFactor > 2) score += 15; else if (stats.profitFactor > 1.5) score += 8;
    if (stats.sharpeRatio > 2) score += 10; else if (stats.sharpeRatio > 1) score += 5;
    if (stats.maxDrawdown < 3) score += 10; else if (stats.maxDrawdown < 6) score += 5; else score -= 10;
    if (stats.riskConsistency > 80) score += 10; else if (stats.riskConsistency > 50) score += 5;
    if (stats.winRate > 55) score += 5;
    if (stats.streakAnalysis.longestLoss > 5) score -= 10;
    return Math.max(0, Math.min(100, score));
  }, [stats]);

  const riskGaugeData = [{ name: 'Risk', value: riskScore, fill: riskScore >= 70 ? '#10b981' : riskScore >= 40 ? '#fbbf24' : '#f43f5e' }];

  return (
    <div className="px-4 pb-6 md:p-0 space-y-6 stagger-children">
      {/* Filter indicator */}
      {timeFilter !== 'all' && (
        <div className="flex items-center gap-2 text-[11px] text-emerald-300 bg-emerald-500/[0.06] border border-emerald-500/15 rounded-full px-3 py-1.5 w-fit uppercase tracking-wider font-semibold">
          <Activity size={11} />
          Filtered · <span className="text-emerald-200">{timeFilter === '7d' ? 'Last 7 Days' : timeFilter === '30d' ? 'Last 30 Days' : timeFilter}</span>
        </div>
      )}

      {/* ============ CINEMATIC HERO PROFIT PANEL ============ */}
      <div className="relative">
        <div className={`hero-glow ${!profitPositive ? 'negative' : ''}`} />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
          className={`relative hero-card ${profitPositive ? '' : 'negative'} overflow-hidden`}
        >
          <div className="relative grid grid-cols-12 gap-0">
            <div className="col-span-12 lg:col-span-8 p-8 sm:p-10 relative">
              <div className="flex items-center gap-2 mb-3">
                <Flame size={12} className="text-emerald-400 animate-breathe" />
                <span className="eyebrow">Net Profit / Equity Performance</span>
              </div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <h1 className={`hero-profit ${!profitPositive ? 'hero-profit-negative' : ''} text-6xl sm:text-7xl lg:text-8xl leading-none`}>
                  {profitPositive ? '+' : '-'}${formatCompact(Math.abs(animatedProfit))}
                </h1>
                <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold ${profitPositive ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25' : 'bg-rose-500/15 text-rose-300 border border-rose-500/25'}`}>
                  {profitPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {netRPositive ? '+' : ''}{animatedNetR.toFixed(2)}R
                </div>
              </div>
              <p className="text-gray-500 text-sm mt-4 max-w-lg leading-relaxed">
                Cumulative realized P&amp;L across <span className="text-gray-300 font-semibold">{stats.totalTrades}</span> executed trades ·
                Win rate <span className="text-emerald-300 font-semibold">{animatedWinRate.toFixed(1)}%</span> ·
                Expectancy <span className={`font-semibold ${stats.expectancy >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{stats.expectancy.toFixed(2)}R</span>
              </p>

              <div className="mt-6 h-20 -mx-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.equityCurve}>
                    <defs>
                      <linearGradient id="heroEquity" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={profitPositive ? '#10b981' : '#f43f5e'} stopOpacity={0.5} />
                        <stop offset="100%" stopColor={profitPositive ? '#10b981' : '#f43f5e'} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="cumulativeR" stroke={profitPositive ? '#34d399' : '#fb7185'} strokeWidth={2} fill="url(#heroEquity)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/[0.06] p-6 sm:p-8 space-y-5 bg-gradient-to-b from-white/[0.02] to-transparent">
              <KpiRow label="Net R" value={`${netRPositive ? '+' : ''}${stats.netR.toFixed(2)}R`} tone={netRPositive ? 'emerald' : 'rose'} />
              <KpiRow label="Win Rate" value={`${stats.winRate.toFixed(1)}%`} tone="emerald" />
              <KpiRow label="Profit Factor" value={stats.profitFactor === Infinity ? '∞' : stats.profitFactor.toFixed(2)} tone="cyan" />
              <KpiRow label="Expectancy" value={`${stats.expectancy.toFixed(2)}R`} tone={stats.expectancy >= 0 ? 'emerald' : 'rose'} />
              <KpiRow label="Max Drawdown" value={`-${formatCompact(Math.abs(stats.maxDrawdown))}R`} tone="rose" />
              <KpiRow label="Sharpe Ratio" value={stats.sharpeRatio.toFixed(2)} tone={stats.sharpeRatio >= 1 ? 'emerald' : 'amber'} />
              <KpiRow label="Sortino Ratio" value={stats.sortinoRatio.toFixed(2)} tone={stats.sortinoRatio >= 1.5 ? 'cyan' : 'amber'} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* ============ INSTITUTIONAL METRICS TILES ============ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <Tile icon={<BarChart3 size={13} />} label="Trades" value={stats.totalTrades.toString()} />
        <Tile icon={<TrendingUp size={13} />} label="Avg Win" value={`${stats.averageWin.toFixed(2)}R`} tone="emerald" />
        <Tile icon={<TrendingDown size={13} />} label="Avg Loss" value={`${stats.averageLoss.toFixed(2)}R`} tone="rose" />
        <Tile icon={<Award size={13} />} label="Win Streak" value={stats.consecutiveWins.toString()} tone="emerald" />
        <Tile icon={<AlertTriangle size={13} />} label="Loss Streak" value={stats.consecutiveLosses.toString()} tone="rose" />
        <Tile icon={<Target size={13} />} label="Risk Cons." value={`${stats.riskConsistency.toFixed(0)}%`} tone="cyan" />
        <Tile icon={<Layers size={13} />} label="Payoff Ratio" value={stats.payoffRatio.toFixed(2)} tone="cyan" />
        <Tile icon={<Gauge size={13} />} label="Calmar" value={stats.calmarRatio.toFixed(2)} tone={stats.calmarRatio >= 1 ? 'emerald' : 'amber'} />
      </div>

      {/* ============ ADVANCED INSTITUTIONAL METRICS ROW ============ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Risk Score Gauge */}
        <ChartCard title="Risk Score" subtitle="Composite risk assessment">
          <div className="flex items-center justify-center py-4">
            <div className="relative w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart innerRadius="70%" outerRadius="100%" data={riskGaugeData} startAngle={180} endAngle={0}>
                  <RadialBar dataKey="value" cornerRadius={10} background={{ fill: 'rgba(255,255,255,0.04)' }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold" style={{ fontFamily: 'Space Grotesk', fontVariantNumeric: 'tabular-nums', color: riskScore >= 70 ? '#6ee7b7' : riskScore >= 40 ? '#fbbf24' : '#fb7185' }}>
                  {riskScore}
                </span>
                <span className="eyebrow !text-[8px] mt-1">
                  {riskScore >= 70 ? 'Low Risk' : riskScore >= 40 ? 'Moderate' : 'High Risk'}
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <MicroMetric label="VaR (95%)" value={`$${formatCompact(Math.abs(stats.valueAtRisk95))}`} tone="rose" />
            <MicroMetric label="R Std Dev" value={stats.rMultipleStdDev.toFixed(2)} tone="cyan" />
            <MicroMetric label="Recovery Factor" value={stats.recoveryFactor.toFixed(2)} tone={stats.recoveryFactor >= 2 ? 'emerald' : 'amber'} />
            <MicroMetric label="Kelly %" value={`${stats.kellyPercent.toFixed(1)}%`} tone={stats.kellyPercent > 0 ? 'emerald' : 'rose'} />
          </div>
        </ChartCard>

        {/* Largest Win/Loss & Current Streak */}
        <ChartCard title="Trade Extremes" subtitle="Largest outcomes & current streak">
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
                  <TrendingUp size={14} className="text-emerald-300" />
                </div>
                <div>
                  <p className="eyebrow !text-[8px]">Largest Win</p>
                  <p className="text-lg font-bold text-emerald-300" style={{ fontFamily: 'Space Grotesk' }}>+{stats.largestWin.toFixed(2)}R</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/25 flex items-center justify-center">
                  <TrendingDown size={14} className="text-rose-300" />
                </div>
                <div>
                  <p className="eyebrow !text-[8px]">Largest Loss</p>
                  <p className="text-lg font-bold text-rose-300" style={{ fontFamily: 'Space Grotesk' }}>{stats.largestLoss.toFixed(2)}R</p>
                </div>
              </div>
            </div>

            <div className="h-px bg-white/[0.06]" />

            {/* Current streak */}
            <div className="text-center">
              <p className="eyebrow mb-2">Current Streak</p>
              <div className="flex items-center justify-center gap-2">
                {stats.streakAnalysis.type === 'win' && <Flame size={20} className="text-emerald-400" />}
                {stats.streakAnalysis.type === 'loss' && <AlertTriangle size={20} className="text-rose-400" />}
                {stats.streakAnalysis.type === null && <Repeat size={20} className="text-gray-500" />}
                <span className={`text-3xl font-bold ${stats.streakAnalysis.type === 'win' ? 'text-emerald-300' : stats.streakAnalysis.type === 'loss' ? 'text-rose-300' : 'text-gray-400'}`} style={{ fontFamily: 'Space Grotesk' }}>
                  {stats.streakAnalysis.current}
                </span>
                <span className="text-sm text-gray-500">
                  {stats.streakAnalysis.type === 'win' ? 'wins' : stats.streakAnalysis.type === 'loss' ? 'losses' : 'neutral'}
                </span>
              </div>
            </div>

            <div className="h-px bg-white/[0.06]" />

            {/* Drawdown duration */}
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center">
                <p className="eyebrow !text-[8px]">Max DD Duration</p>
                <p className="text-base font-bold text-rose-300" style={{ fontFamily: 'Space Grotesk' }}>{stats.maxDrawdownDuration} trades</p>
              </div>
              <div className="text-center">
                <p className="eyebrow !text-[8px]">Avg DD Duration</p>
                <p className="text-base font-bold text-amber-300" style={{ fontFamily: 'Space Grotesk' }}>{stats.avgDrawdownDuration.toFixed(1)} trades</p>
              </div>
            </div>
          </div>
        </ChartCard>

        {/* Outcome & R-Multiple Distribution */}
        <ChartCard title="Outcome & R Distribution" subtitle="Win/Loss/BE split with R-multiple spread">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={outcomeData} cx="48%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" paddingAngle={3} stroke="rgba(255,255,255,0.05)">
                {outcomeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip {...premiumTooltip} />
              <Legend wrapperStyle={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.08em' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ============ EQUITY CURVE + DRAWDOWN (COMBINED) ============ */}
      <ChartCard title="Equity Curve & Drawdown" subtitle="Cumulative R with underwater chart overlay">
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={stats.equityCurve} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="equityGradInst" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="ddGradInst" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="trade" axisLine={false} tickLine={false} />
            <YAxis yAxisId="equity" axisLine={false} tickLine={false} tickFormatter={v => formatCompact(v)} />
            <YAxis yAxisId="drawdown" orientation="right" axisLine={false} tickLine={false} tickFormatter={v => formatCompact(v)} />
            <Tooltip {...premiumTooltip} />
            <Area yAxisId="equity" type="monotone" dataKey="cumulativeR" stroke="#34d399" fill="url(#equityGradInst)" strokeWidth={2.5} dot={false} name="Equity (R)" />
            <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
          </ComposedChart>
        </ResponsiveContainer>
        {/* Drawdown below */}
        <div className="mt-2">
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart data={stats.drawdownCurve} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="ddGradBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="trade" axisLine={false} tickLine={false} tick={false} />
              <YAxis axisLine={false} tickLine={false} tick={false} />
              <Area type="monotone" dataKey="drawdown" stroke="#fb7185" fill="url(#ddGradBar)" strokeWidth={1.5} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* ============ R-MULTIPLE SCATTER + DISTRIBUTION ============ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="R-Multiple Scatter" subtitle="Per-trade R distribution with outcome coloring">
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" type="number" name="Trade #" axisLine={false} tickLine={false} />
              <YAxis dataKey="y" type="number" name="R-Multiple" axisLine={false} tickLine={false} />
              <Tooltip {...premiumTooltip} />
              <Scatter data={rrScatter} fill="#10b981">
                {rrScatter.map((entry, i) => (
                  <Cell key={i} fill={entry.outcome === 'Win' ? '#10b981' : entry.outcome === 'Loss' ? '#f43f5e' : '#64748b'} fillOpacity={0.7} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="R-Multiple Distribution" subtitle="Frequency by R bucket">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={rMultipleDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip {...premiumTooltip} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {rMultipleDistribution.map((d, i) => <Cell key={i} fill={d.name.startsWith('-') || d.name.startsWith('<') ? '#f43f5e' : d.name === '0R' ? '#64748b' : '#22d3ee'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ============ SESSION + DIRECTION + DAY OF WEEK ============ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard title="Session Performance" subtitle="Win rate by trading session">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={sessionChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip {...premiumTooltip} />
              <Bar dataKey="winRate" fill="#10b981" radius={[6, 6, 0, 0]} name="Win Rate %" />
              <Bar dataKey="netR" fill="#22d3ee" radius={[6, 6, 0, 0]} name="Net R" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Direction Performance" subtitle="Buy/Sell analysis">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={directionChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip {...premiumTooltip} />
              <Legend wrapperStyle={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.08em' }} />
              <Bar dataKey="winRate" fill="#22d3ee" name="Win Rate %" radius={[6, 6, 0, 0]} />
              <Bar dataKey="netR" fill="#10b981" name="Net R" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Day of Week" subtitle="Performance by weekday">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={dowChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip {...premiumTooltip} />
              <Bar dataKey="winRate" fill="#10b981" radius={[6, 6, 0, 0]} name="Win Rate %" />
              <Bar dataKey="netR" fill="#22d3ee" radius={[6, 6, 0, 0]} name="Net R" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ============ INSTRUMENT + MONTHLY PNL ============ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Instrument Profitability" subtitle="Top instruments ranked by Net R">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={pairChartData} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" axisLine={false} tickLine={false} tickFormatter={v => formatCompact(v)} />
              <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={70} />
              <Tooltip {...premiumTooltip} />
              <Bar dataKey="netR" radius={[0, 6, 6, 0]}>
                {pairChartData.map((entry, i) => <Cell key={i} fill={entry.netR >= 0 ? '#10b981' : '#f43f5e'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly P&L" subtitle="Profit breakdown by month">
          {monthlyChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={monthlyChartData}>
                <defs>
                  <linearGradient id="monthlyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={v => formatCompact(v)} />
                <Tooltip {...premiumTooltip} />
                <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
                <Bar dataKey="pnl" radius={[6, 6, 0, 0]} name="P&L">
                  {monthlyChartData.map((entry, i) => <Cell key={i} fill={entry.pnl >= 0 ? '#10b981' : '#f43f5e'} />)}
                </Bar>
                <Line type="monotone" dataKey="pnl" stroke="#34d399" strokeWidth={2} dot={false} name="Trend" />
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-600 text-sm">Not enough data for monthly breakdown</div>
          )}
        </ChartCard>
      </div>

      {/* ============ STREAK ANALYSIS + EMOTION ============ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Streak Analysis" subtitle="Win/Loss streak frequency distribution">
          {streakVisual.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={streakVisual}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="length" axisLine={false} tickLine={false} label={{ value: 'Streak Length', position: 'insideBottom', offset: -5, style: { fill: 'rgba(255,255,255,0.3)', fontSize: 10 } }} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip {...premiumTooltip} />
                <Legend wrapperStyle={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.08em' }} />
                <Bar dataKey="wins" fill="#10b981" radius={[6, 6, 0, 0]} name="Win Streaks" />
                <Bar dataKey="losses" fill="#f43f5e" radius={[6, 6, 0, 0]} name="Loss Streaks" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-600 text-sm">Not enough streak data</div>
          )}
        </ChartCard>

        {emotionChartData.length > 0 && (
          <ChartCard title="Emotion Analysis" subtitle="Win rate & average R by emotional state">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={emotionChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} interval={0} angle={-30} textAnchor="end" height={60} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip {...premiumTooltip} />
                <Legend wrapperStyle={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.08em' }} />
                <Bar dataKey="winRate" fill="#10b981" name="Win Rate %" radius={[6, 6, 0, 0]} />
                <Bar dataKey="avgR" fill="#22d3ee" name="Avg R" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>

      {/* ============ BEST PERFORMERS ============ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="stat-tile-premium p-6 relative overflow-hidden"
        >
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/[0.04] rounded-full blur-2xl pointer-events-none" />
          <p className="eyebrow mb-2">Best Session</p>
          <p className="text-2xl font-bold text-emerald-300" style={{ fontFamily: 'Space Grotesk' }}>{stats.mostProfitableSession || 'N/A'}</p>
          {stats.mostProfitableSession && stats.sessionPerformance[stats.mostProfitableSession] && (
            <p className="text-xs text-gray-500 mt-2">
              Net R: <span className="text-gray-300 font-mono">{formatCompact(stats.sessionPerformance[stats.mostProfitableSession].netR)}</span> ·
              Win Rate: <span className="text-gray-300 font-mono">{stats.sessionPerformance[stats.mostProfitableSession].winRate.toFixed(1)}%</span>
            </p>
          )}
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="stat-tile-premium p-6 relative overflow-hidden"
        >
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-cyan-500/[0.04] rounded-full blur-2xl pointer-events-none" />
          <p className="eyebrow mb-2">Best Instrument</p>
          <p className="text-2xl font-bold text-cyan-300" style={{ fontFamily: 'Space Grotesk' }}>{stats.mostProfitablePair || 'N/A'}</p>
          {stats.mostProfitablePair && stats.pairPerformance[stats.mostProfitablePair] && (
            <p className="text-xs text-gray-500 mt-2">
              Net R: <span className="text-gray-300 font-mono">{formatCompact(stats.pairPerformance[stats.mostProfitablePair].netR)}</span> ·
              Win Rate: <span className="text-gray-300 font-mono">{stats.pairPerformance[stats.mostProfitablePair].winRate.toFixed(1)}%</span>
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function KpiRow({ label, value, tone }: { label: string; value: string; tone: 'emerald' | 'rose' | 'cyan' | 'amber' }) {
  const toneClass = tone === 'emerald' ? 'text-emerald-300' : tone === 'rose' ? 'text-rose-300' : tone === 'amber' ? 'text-amber-300' : 'text-cyan-300';
  return (
    <div className="flex items-center justify-between border-b border-white/[0.04] pb-3 last:border-0 last:pb-0">
      <span className="eyebrow">{label}</span>
      <span className={`tile-value text-lg ${toneClass}`}>{value}</span>
    </div>
  );
}

function Tile({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone?: 'emerald' | 'rose' | 'cyan' | 'amber' }) {
  const toneClass = tone === 'emerald' ? 'text-emerald-300' : tone === 'rose' ? 'text-rose-300' : tone === 'amber' ? 'text-amber-300' : tone === 'cyan' ? 'text-cyan-300' : 'text-white';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
      className="stat-tile-premium p-3.5"
    >
      <div className="flex items-center gap-1.5 text-white/40 mb-2">
        {icon}
        <span className="tile-label text-[9px]">{label}</span>
      </div>
      <p className={`tile-value text-[17px] ${toneClass}`}>{value}</p>
    </motion.div>
  );
}

function MicroMetric({ label, value, tone }: { label: string; value: string; tone: 'emerald' | 'rose' | 'cyan' | 'amber' }) {
  const colorClass = tone === 'emerald' ? 'text-emerald-300' : tone === 'rose' ? 'text-rose-300' : tone === 'amber' ? 'text-amber-300' : 'text-cyan-300';
  return (
    <div className="surface-soft rounded-lg p-2.5 text-center">
      <p className="eyebrow !text-[8px] mb-0.5">{label}</p>
      <p className={`text-sm font-bold ${colorClass}`} style={{ fontFamily: 'Space Grotesk', fontVariantNumeric: 'tabular-nums' }}>{value}</p>
    </div>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
      className="glass-panel p-5 chart-card relative overflow-hidden"
    >
      <div className="absolute -top-8 -right-8 w-24 h-24 bg-emerald-500/[0.03] rounded-full blur-2xl pointer-events-none" />
      <div className="relative">
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <h3 className="eyebrow">{title}</h3>
            {subtitle && <p className="text-[10px] text-white/30 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {children}
      </div>
    </motion.div>
  );
}
