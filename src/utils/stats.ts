import type { Trade, JournalStats, Session, Direction, Emotion } from '../types/journal';

export function calculateStats(trades: Trade[], fixedTradeRisk: number): JournalStats {
  if (trades.length === 0) {
    return emptyStats();
  }

  const wins = trades.filter(t => t.outcome === 'Win');
  const losses = trades.filter(t => t.outcome === 'Loss');
  const breakevens = trades.filter(t => t.outcome === 'BE');

  const totalRGained = wins.reduce((sum, t) => sum + Math.max(0, t.rMultiple), 0);
  const totalRLost = losses.reduce((sum, t) => sum + Math.abs(Math.min(0, t.rMultiple)), 0);
  const netR = totalRGained - totalRLost;
  const netProfit = trades.reduce((sum, t) => sum + t.pnl, 0);

  const profitFactor = totalRLost > 0 ? totalRGained / totalRLost : totalRGained > 0 ? Infinity : 0;
  const expectancy = trades.length > 0 ? netR / trades.length : 0;
  const averageRR = trades.length > 0 ? trades.reduce((s, t) => s + t.rMultiple, 0) / trades.length : 0;
  const averageWin = wins.length > 0 ? wins.reduce((s, t) => s + t.rMultiple, 0) / wins.length : 0;
  const averageLoss = losses.length > 0 ? losses.reduce((s, t) => s + t.rMultiple, 0) / losses.length : 0;

  const { maxDrawdown, consecutiveWins, consecutiveLosses, equityCurve, drawdownCurve, maxDrawdownDuration, avgDrawdownDuration } = calculateEquityAndDrawdown(trades);

  const sessionPerformance = calculateSessionPerformance(trades);
  const pairPerformance = calculatePairPerformance(trades);
  const timeframePerformance = calculateTimeframePerformance(trades);
  const directionPerformance = calculateDirectionPerformance(trades);
  const emotionAnalysis = calculateEmotionAnalysis(trades);

  const riskValues = trades.map(t => t.riskAmount);
  const riskConsistency = calculateRiskConsistency(riskValues, fixedTradeRisk);

  const mostProfitableSession = findMostProfitableKey(sessionPerformance) as Session | null;
  const mostProfitablePair = findMostProfitableKey(pairPerformance) as string | null;

  // Institutional metrics
  const rMultiples = trades.map(t => t.rMultiple);
  const pnlValues = trades.map(t => t.pnl);
  const rStdDev = stdDev(rMultiples);
  const sharpeRatio = rStdDev > 0 ? (averageRR / rStdDev) * Math.sqrt(252) : 0;

  const negativeRs = rMultiples.filter(r => r < 0);
  const downSideDev = negativeRs.length > 0 ? stdDev(negativeRs) : 0;
  const sortinoRatio = downSideDev > 0 ? (averageRR / downSideDev) * Math.sqrt(252) : 0;

  const calmarRatio = maxDrawdown > 0 ? (netR / maxDrawdown) : 0;
  const recoveryFactor = maxDrawdown > 0 ? netProfit / (maxDrawdown * fixedTradeRisk) : 0;

  // Value at Risk (95th percentile - best 5% worst losses)
  const sortedPnl = [...pnlValues].sort((a, b) => a - b);
  const varIdx = Math.floor(sortedPnl.length * 0.05);
  const valueAtRisk95 = sortedPnl[varIdx] || 0;

  const largestWin = Math.max(...rMultiples, 0);
  const largestLoss = Math.min(...rMultiples, 0);

  const payoffRatio = Math.abs(averageLoss) > 0 ? Math.abs(averageWin) / Math.abs(averageLoss) : 0;

  // Kelly criterion
  const w = wins.length / trades.length;
  const kellyPercent = payoffRatio > 0 ? ((w * payoffRatio - (1 - w)) / payoffRatio) * 100 : 0;

  // Day of week performance
  const dayOfWeekPerformance = calculateDayOfWeekPerformance(trades);

  // Monthly PnL
  const monthlyPnl = calculateMonthlyPnl(trades);

  // Streak analysis
  const streakAnalysis = calculateStreakAnalysis(trades);

  // PnL by hour
  const pnlByHour = calculatePnlByHour(trades);

  return {
    totalTrades: trades.length,
    wins: wins.length,
    losses: losses.length,
    breakevens: breakevens.length,
    winRate: trades.length > 0 ? (wins.length / trades.length) * 100 : 0,
    lossRate: trades.length > 0 ? (losses.length / trades.length) * 100 : 0,
    beRate: trades.length > 0 ? (breakevens.length / trades.length) * 100 : 0,
    totalRGained,
    totalRLost,
    netR,
    netProfit,
    profitFactor,
    expectancy,
    averageRR,
    averageWin,
    averageLoss,
    maxDrawdown,
    consecutiveWins,
    consecutiveLosses,
    sessionPerformance,
    pairPerformance,
    timeframePerformance,
    directionPerformance,
    riskConsistency,
    emotionAnalysis,
    mostProfitableSession,
    mostProfitablePair,
    equityCurve,
    drawdownCurve,
    sharpeRatio,
    sortinoRatio,
    calmarRatio,
    recoveryFactor,
    valueAtRisk95,
    maxDrawdownDuration,
    avgDrawdownDuration,
    averageTradeDuration: 0,
    largestWin,
    largestLoss,
    rMultipleStdDev: rStdDev,
    payoffRatio,
    kellyPercent,
    dayOfWeekPerformance,
    monthlyPnl,
    streakAnalysis,
    pnlByHour,
  };
}

function emptyStats(): JournalStats {
  return {
    totalTrades: 0, wins: 0, losses: 0, breakevens: 0,
    winRate: 0, lossRate: 0, beRate: 0,
    totalRGained: 0, totalRLost: 0, netR: 0, netProfit: 0,
    profitFactor: 0, expectancy: 0, averageRR: 0,
    averageWin: 0, averageLoss: 0, maxDrawdown: 0,
    consecutiveWins: 0, consecutiveLosses: 0,
    sessionPerformance: {} as any,
    pairPerformance: {},
    timeframePerformance: {},
    directionPerformance: {} as any,
    riskConsistency: 0,
    emotionAnalysis: {} as any,
    mostProfitableSession: null,
    mostProfitablePair: null,
    equityCurve: [],
    drawdownCurve: [],
    sharpeRatio: 0, sortinoRatio: 0, calmarRatio: 0, recoveryFactor: 0,
    valueAtRisk95: 0, maxDrawdownDuration: 0, avgDrawdownDuration: 0,
    averageTradeDuration: 0, largestWin: 0, largestLoss: 0,
    rMultipleStdDev: 0, payoffRatio: 0, kellyPercent: 0,
    dayOfWeekPerformance: {},
    monthlyPnl: [],
    streakAnalysis: { current: 0, type: null, longestWin: 0, longestLoss: 0, winStreaks: [], lossStreaks: [] },
    pnlByHour: [],
  };
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const sqDiffs = values.map(v => Math.pow(v - mean, 2));
  return Math.sqrt(sqDiffs.reduce((s, d) => s + d, 0) / (values.length - 1));
}

function calculateEquityAndDrawdown(trades: Trade[]) {
  let cumulativeR = 0;
  let cumulativePnl = 0;
  let peak = 0;
  let maxDrawdown = 0;
  let consecutiveWins = 0;
  let consecutiveLosses = 0;
  let maxConsecutiveWins = 0;
  let maxConsecutiveLosses = 0;

  const equityCurve: { trade: number; cumulativeR: number; cumulativePnl: number }[] = [];
  const drawdownCurve: { trade: number; drawdown: number }[] = [];

  let ddStart = -1;
  let maxDDDuration = 0;
  let totalDDDuration = 0;
  let ddCount = 0;
  let inDrawdown = false;

  for (let i = 0; i < trades.length; i++) {
    const t = trades[i];
    cumulativeR += t.rMultiple;
    cumulativePnl += t.pnl;

    if (cumulativeR > peak) {
      if (inDrawdown) {
        const dur = i - ddStart;
        totalDDDuration += dur;
        ddCount++;
        if (dur > maxDDDuration) maxDDDuration = dur;
        inDrawdown = false;
      }
      peak = cumulativeR;
    } else if (cumulativeR < peak && !inDrawdown) {
      inDrawdown = true;
      ddStart = i;
    }

    const drawdown = peak - cumulativeR;
    if (drawdown > maxDrawdown) maxDrawdown = drawdown;

    if (t.outcome === 'Win') {
      consecutiveWins++;
      consecutiveLosses = 0;
      if (consecutiveWins > maxConsecutiveWins) maxConsecutiveWins = consecutiveWins;
    } else if (t.outcome === 'Loss') {
      consecutiveLosses++;
      consecutiveWins = 0;
      if (consecutiveLosses > maxConsecutiveLosses) maxConsecutiveLosses = consecutiveLosses;
    } else {
      consecutiveWins = 0;
      consecutiveLosses = 0;
    }

    equityCurve.push({ trade: i + 1, cumulativeR, cumulativePnl });
    drawdownCurve.push({ trade: i + 1, drawdown: -drawdown });
  }

  if (inDrawdown) {
    const dur = trades.length - ddStart;
    totalDDDuration += dur;
    ddCount++;
    if (dur > maxDDDuration) maxDDDuration = dur;
  }

  return {
    maxDrawdown,
    consecutiveWins: maxConsecutiveWins,
    consecutiveLosses: maxConsecutiveLosses,
    equityCurve,
    drawdownCurve,
    maxDrawdownDuration: maxDDDuration,
    avgDrawdownDuration: ddCount > 0 ? totalDDDuration / ddCount : 0,
  };
}

function calculateSessionPerformance(trades: Trade[]) {
  const sessions = ['Asian', 'London', 'New York'] as Session[];
  const result: JournalStats['sessionPerformance'] = {} as any;
  for (const session of sessions) {
    const sessionTrades = trades.filter(t => t.session === session);
    if (sessionTrades.length === 0) continue;
    const wins = sessionTrades.filter(t => t.outcome === 'Win').length;
    const netR = sessionTrades.reduce((s, t) => s + t.rMultiple, 0);
    result[session] = {
      trades: sessionTrades.length,
      winRate: (wins / sessionTrades.length) * 100,
      netR,
      expectancy: netR / sessionTrades.length,
    };
  }
  return result;
}

function calculatePairPerformance(trades: Trade[]) {
  const pairs = [...new Set(trades.map(t => t.pair))];
  const result: JournalStats['pairPerformance'] = {};
  for (const pair of pairs) {
    const pairTrades = trades.filter(t => t.pair === pair);
    const wins = pairTrades.filter(t => t.outcome === 'Win').length;
    const netR = pairTrades.reduce((s, t) => s + t.rMultiple, 0);
    result[pair] = {
      trades: pairTrades.length,
      winRate: (wins / pairTrades.length) * 100,
      netR,
      expectancy: netR / pairTrades.length,
    };
  }
  return result;
}

function calculateTimeframePerformance(trades: Trade[]) {
  const tfs = [...new Set(trades.map(t => t.timeframe))];
  const result: JournalStats['timeframePerformance'] = {};
  for (const tf of tfs) {
    const tfTrades = trades.filter(t => t.timeframe === tf);
    const wins = tfTrades.filter(t => t.outcome === 'Win').length;
    const netR = tfTrades.reduce((s, t) => s + t.rMultiple, 0);
    result[tf] = {
      trades: tfTrades.length,
      winRate: (wins / tfTrades.length) * 100,
      netR,
    };
  }
  return result;
}

function calculateDirectionPerformance(trades: Trade[]) {
  const dirs = ['Buy', 'Sell', 'Wait'] as Direction[];
  const result: JournalStats['directionPerformance'] = {} as any;
  for (const dir of dirs) {
    const dirTrades = trades.filter(t => t.direction === dir);
    if (dirTrades.length === 0) continue;
    const wins = dirTrades.filter(t => t.outcome === 'Win').length;
    const netR = dirTrades.reduce((s, t) => s + t.rMultiple, 0);
    result[dir] = {
      trades: dirTrades.length,
      winRate: (wins / dirTrades.length) * 100,
      netR,
    };
  }
  return result;
}

function calculateEmotionAnalysis(trades: Trade[]) {
  const emotions = ['Confident' , 'Anxious' , 'FOMO' , 'Patient' , 'Revenge' , 'Calm' , 'Disciplined' , 'Undisciplined' , 'Greedy' , 'Fearful' , 'Frustrated' , 'Happy' , 'Neutral' , 'Focused'] as Emotion[];
  const result: JournalStats['emotionAnalysis'] = {} as any;
  for (const emotion of emotions) {
    const emotionTrades = trades.filter(t => t.emotion === emotion);
    if (emotionTrades.length === 0) continue;
    const wins = emotionTrades.filter(t => t.outcome === 'Win').length;
    const avgR = emotionTrades.reduce((s, t) => s + t.rMultiple, 0) / emotionTrades.length;
    result[emotion] = {
      count: emotionTrades.length,
      winRate: (wins / emotionTrades.length) * 100,
      avgR,
    };
  }
  return result;
}

function calculateRiskConsistency(riskValues: number[], fixedRisk: number): number {
  if (riskValues.length === 0) return 0;
  const matches = riskValues.filter(r => r === fixedRisk).length;
  return (matches / riskValues.length) * 100;
}

function findMostProfitableKey(perf: Record<string, { netR: number }>): string | null {
  let best: string | null = null;
  let bestR = -Infinity;
  for (const [key, val] of Object.entries(perf)) {
    if (val.netR > bestR) {
      bestR = val.netR;
      best = key;
    }
  }
  return bestR > 0 ? best : null;
}

function calculateDayOfWeekPerformance(trades: Trade[]) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const result: JournalStats['dayOfWeekPerformance'] = {};
  for (const day of days) {
    const dayTrades = trades.filter(t => {
      const d = new Date(t.date + 'T00:00:00');
      return days[d.getDay()] === day;
    });
    if (dayTrades.length === 0) continue;
    const wins = dayTrades.filter(t => t.outcome === 'Win').length;
    const netR = dayTrades.reduce((s, t) => s + t.rMultiple, 0);
    result[day] = { trades: dayTrades.length, winRate: (wins / dayTrades.length) * 100, netR };
  }
  return result;
}

function calculateMonthlyPnl(trades: Trade[]) {
  const monthMap: Record<string, { pnl: number; trades: number }> = {};
  for (const t of trades) {
    const m = t.date.slice(0, 7);
    if (!monthMap[m]) monthMap[m] = { pnl: 0, trades: 0 };
    monthMap[m].pnl += t.pnl;
    monthMap[m].trades++;
  }
  return Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({ month, pnl: Number(data.pnl.toFixed(2)), trades: data.trades }));
}

function calculateStreakAnalysis(trades: Trade[]) {
  let current = 0;
  let type: 'win' | 'loss' | 'none' | null = null;
  let longestWin = 0;
  let longestLoss = 0;
  const winStreaks: number[] = [];
  const lossStreaks: number[] = [];
  let wStreak = 0;
  let lStreak = 0;

  for (const t of trades) {
    if (t.outcome === 'Win') {
      wStreak++;
      if (lStreak > 0) { lossStreaks.push(lStreak); lStreak = 0; }
      if (wStreak > longestWin) longestWin = wStreak;
    } else if (t.outcome === 'Loss') {
      lStreak++;
      if (wStreak > 0) { winStreaks.push(wStreak); wStreak = 0; }
      if (lStreak > longestLoss) longestLoss = lStreak;
    } else {
      if (wStreak > 0) winStreaks.push(wStreak);
      if (lStreak > 0) lossStreaks.push(lStreak);
      wStreak = 0;
      lStreak = 0;
    }
  }
  if (wStreak > 0) winStreaks.push(wStreak);
  if (lStreak > 0) lossStreaks.push(lStreak);

  // Current streak
  if (trades.length > 0) {
    let lastType: 'win' | 'loss' | null = null;
    let count = 0;
    for (let i = trades.length - 1; i >= 0; i--) {
      const o = trades[i].outcome;
      if (o === 'Win' || o === 'Loss') {
        const t = o === 'Win' ? 'win' : 'loss';
        if (lastType === null) { lastType = t; count = 1; }
        else if (t === lastType) count++;
        else break;
      } else break;
    }
    current = count;
    type = lastType;
  }

  return { current, type, longestWin, longestLoss, winStreaks, lossStreaks };
}

function calculatePnlByHour(trades: Trade[]) {
  const hourMap: Record<number, { pnl: number; trades: number }> = {};
  for (const t of trades) {
    const h = new Date(t.createdAt).getHours();
    if (!hourMap[h]) hourMap[h] = { pnl: 0, trades: 0 };
    hourMap[h].pnl += t.pnl;
    hourMap[h].trades++;
  }
  return Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    pnl: hourMap[i]?.pnl || 0,
    trades: hourMap[i]?.trades || 0,
  })).filter(h => h.trades > 0);
}
