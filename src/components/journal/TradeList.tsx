import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Plus, Eye, CreditCard as Edit3, Trash2,
  TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp,
  CalendarDays, X, Clock, SlidersHorizontal
} from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Select } from '../ui/Input';
import { TradeFormPage } from './TradeForm';
import { TradeDetailPage } from './TradeDetail';
import { PairLogo } from '../ui/PairLogo';
import { MobileFilterSheet } from '../mobile/MobileFilterSheet';
import { useToast } from '../ui/Toast';
import { useJournal  } from '../../context/JournalContext';
import type {TimeFilter} from '../../context/JournalContext';
import { useIsMobile } from '../../hooks/useIsMobile';
import { formatCurrency, formatR } from '../../utils/format';
import type { Trade, Outcome } from '../../types/journal';
import { SESSIONS, DIRECTIONS, OUTCOMES, TIMEFRAMES, EMOTIONS, EMOTION_EMOJIS } from '../../types/journal';

type WorkspaceMode =
  | { kind: 'list' }
  | { kind: 'add' }
  | { kind: 'edit'; trade: Trade }
  | { kind: 'view'; trade: Trade };

type SortOption = 'newest' | 'oldest' | 'highestR' | 'lowestR' | 'highestProfit' | 'lowestProfit' | 'highestRisk' | 'lowestRisk' | 'pairAZ' | 'pairZA';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'highestR', label: 'Highest R' },
  { value: 'lowestR', label: 'Lowest R' },
  { value: 'highestProfit', label: 'Highest Profit' },
  { value: 'lowestProfit', label: 'Lowest Profit' },
  { value: 'highestRisk', label: 'Highest Risk' },
  { value: 'lowestRisk', label: 'Lowest Risk' },
  { value: 'pairAZ', label: 'Instrument A-Z' },
  { value: 'pairZA', label: 'Instrument Z-A' },
];

const TIME_FILTER_OPTIONS: { value: TimeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: '1M', label: '1M' },
  { value: '3M', label: '3M' },
  { value: '6M', label: '6M' },
  { value: 'YTD', label: 'YTD' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: 'custom', label: 'Custom' },
];

export function TradeList() {
  const { journalData, deleteTrade, restoreTrade, timeFilter, setTimeFilter, customDateFrom, setCustomDateFrom, customDateTo, setCustomDateTo, filteredTrades, selectedYear } = useJournal();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [filterPair, setFilterPair] = useState('');
  const [filterSession, setFilterSession] = useState('');
  const [filterDirection, setFilterDirection] = useState('');
  const [filterOutcome, setFilterOutcome] = useState('');
  const [filterTimeframe, setFilterTimeframe] = useState('');
  const [filterEmotion, setFilterEmotion] = useState('');
  const [filterWinLossOnly, setFilterWinLossOnly] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [mode, setMode] = useState<WorkspaceMode>({ kind: 'list' });
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const isMobile = useIsMobile();

  const allTrades = journalData?.trades || [];

  const goList = () => setMode({ kind: 'list' });

  const handleInstantDelete = (trade: Trade) => {
    deleteTrade(trade.id);
    showToast({
      title: 'Trade deleted',
      description: `${trade.pair} · ${trade.date}`,
      variant: 'danger',
      duration: 6000,
      action: { label: 'Undo', onClick: () => restoreTrade(trade) },
    });
  };

  


  const displayedTrades = useMemo(() => {
    const result = filteredTrades.filter(t => {
      if (search) {
        const s = search.toLowerCase();
        const searchable = [t.pair, t.reason, t.whatWentRight, t.whatWentWrong, t.lesson, t.emotion, ...t.screenshots].join(' ').toLowerCase();
        if (!searchable.includes(s)) return false;
      }
      if (filterPair && t.pair !== filterPair) return false;
      if (filterSession && t.session !== filterSession) return false;
      if (filterDirection && t.direction !== filterDirection) return false;
      if (filterOutcome && t.outcome !== filterOutcome) return false;
      if (filterTimeframe && t.timeframe !== filterTimeframe) return false;
      if (filterEmotion && t.emotion !== filterEmotion) return false;
      if (filterWinLossOnly === 'wins' && t.outcome !== 'Win') return false;
      if (filterWinLossOnly === 'losses' && t.outcome !== 'Loss') return false;
      return true;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case 'oldest': return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'highestR': return b.rMultiple - a.rMultiple;
        case 'lowestR': return a.rMultiple - b.rMultiple;
        case 'highestProfit': return b.pnl - a.pnl;
        case 'lowestProfit': return a.pnl - b.pnl;
        case 'highestRisk': return b.riskAmount - a.riskAmount;
        case 'lowestRisk': return a.riskAmount - b.riskAmount;
        case 'pairAZ': return a.pair.localeCompare(b.pair);
        case 'pairZA': return b.pair.localeCompare(a.pair);
        default: return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });

    return result;
  }, [filteredTrades, search, filterPair, filterSession, filterDirection, filterOutcome, filterTimeframe, filterEmotion, filterWinLossOnly, sortBy]);

  const uniquePairs = [...new Set(allTrades.map(t => t.pair))];

  const hasActiveFilters = filterPair || filterSession || filterDirection || filterOutcome || filterTimeframe || filterEmotion || filterWinLossOnly;

  const clearFilters = () => {
    setFilterPair(''); setFilterSession(''); setFilterDirection('');
    setFilterOutcome(''); setFilterTimeframe(''); setFilterEmotion('');
    setFilterWinLossOnly('');
  };


  const outcomeIcon = (outcome: Outcome) => {
    if (outcome === 'Win') return <TrendingUp size={12} className="text-emerald-300" />;
    if (outcome === 'Loss') return <TrendingDown size={12} className="text-rose-300" />;
    return <Minus size={12} className="text-gray-400" />;
  };

  const outcomeBadge = (outcome: Outcome) => {
    const cls = outcome === 'Win' ? 'chip-emerald' : outcome === 'Loss' ? 'chip-rose' : 'chip-neutral';
    return `chip-base ${cls}`;
  };

  // Render workspace pages instead of list when not in list mode
  if (mode.kind === 'add') {
    return (
      <div className={isMobile ? 'px-4 pb-6 pt-2' : ''}>
        <TradeFormPage onClose={goList} />
      </div>
    );
  }
  if (mode.kind === 'edit') {
    return (
      <div className={isMobile ? 'px-4 pb-6 pt-2' : ''}>
        <TradeFormPage trade={mode.trade} onClose={goList} />
      </div>
    );
  }
  if (mode.kind === 'view') {
    return (
      <div className={isMobile ? 'px-4 pb-6 pt-2' : ''}>
        <TradeDetailPage
          trade={mode.trade}
          onClose={goList}
          onEdit={(t) => setMode({ kind: 'edit', trade: t })}
          onDelete={handleInstantDelete}
        />
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className="px-4 pb-6 space-y-4">
        {/* Mobile header */}
        <div className="flex items-center justify-between pt-2">
          <div>
            <p className="eyebrow text-emerald-300/70">Trade Ledger</p>
            <h1 className="text-xl font-bold text-white mt-0.5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              <span className="text-emerald-400">{displayedTrades.length}</span> Trades
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMobileFilters(true)}
              className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors relative ${hasActiveFilters ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' : 'bg-white/[0.04] border-white/[0.08] text-gray-400'}`}
            >
              <SlidersHorizontal size={16} />
              {hasActiveFilters && <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full" />}
            </button>
            <Button variant="primary" size="sm" onClick={() => setMode({ kind: 'add' })}>
              <Plus size={14} strokeWidth={2.5} /> Add
            </Button>
          </div>
        </div>

        {/* Search bar */}
        <div className="pt-2">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search trades..."
            className="input-premium"
          />
        </div>

        {/* Divider */}
        <div className="h-px bg-white/[0.06]" />

        {/* Trade cards */}
        {displayedTrades.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-gray-500 text-sm">No trades found.</p>
          </GlassCard>
        ) : (
          <>
            {/* Mobile results bar */}
            {displayedTrades.length > 0 && (
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] text-gray-500">
                  <span className="text-gray-300 font-semibold">{displayedTrades.length}</span> trade{displayedTrades.length !== 1 ? 's' : ''}
                </span>
                {(() => {
                  const totalPnl = displayedTrades.reduce((s, t) => s + t.pnl, 0);
                  const wins = displayedTrades.filter(t => t.outcome === 'Win').length;
                  const losses = displayedTrades.filter(t => t.outcome === 'Loss').length;
                  return (
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-mono font-bold ${totalPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {totalPnl >= 0 ? '+' : ''}{formatCurrency(totalPnl)}
                      </span>
                      <span className="text-gray-700">·</span>
                      <span className="text-[10px] text-emerald-400/70 font-semibold">{wins}W</span>
                      <span className="text-[10px] text-gray-600">/</span>
                      <span className="text-[10px] text-rose-400/70 font-semibold">{losses}L</span>
                    </div>
                  );
                })()}
              </div>
            )}
            <div className="space-y-3">
            <AnimatePresence>
              {displayedTrades.map((trade, i) => (
                <motion.div
                  key={trade.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ delay: i * 0.02, duration: 0.2 }}
                >
                  <MobileTradeCard
                    trade={trade}
                    onView={() => setMode({ kind: 'view', trade })}
                    onEdit={() => setMode({ kind: 'edit', trade })}
                    onDelete={() => handleInstantDelete(trade)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          </>
        )}

        {/* Spacer */}
        <div className="h-2" />

        {/* Mobile filter sheet */}
        <MobileFilterSheet
          isOpen={showMobileFilters}
          onClose={() => setShowMobileFilters(false)}
          filterPair={filterPair} setFilterPair={setFilterPair}
          filterSession={filterSession} setFilterSession={setFilterSession}
          filterDirection={filterDirection} setFilterDirection={setFilterDirection}
          filterOutcome={filterOutcome} setFilterOutcome={setFilterOutcome}
          filterTimeframe={filterTimeframe} setFilterTimeframe={setFilterTimeframe}
          filterEmotion={filterEmotion} setFilterEmotion={setFilterEmotion}
          filterWinLossOnly={filterWinLossOnly} setFilterWinLossOnly={setFilterWinLossOnly}
          sortBy={sortBy} setSortBy={setSortBy}
          uniquePairs={uniquePairs}
          onClear={clearFilters}
        />

      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
            Trade Ledger
          </h2>
          <p className="text-xs text-gray-500 mt-0.5 uppercase tracking-wider font-semibold">
            <span className="text-emerald-400">{displayedTrades.length}</span> execution{displayedTrades.length !== 1 ? 's' : ''} · Live journal
          </p>
        </div>
        <Button variant="primary" size="md" onClick={() => setMode({ kind: 'add' })}>
          <Plus size={15} strokeWidth={2.5} /> New Trade
        </Button>
      </div>

     
      {/* TIME QUICK FILTERS + CUSTOM DATE RANGE */}
      <GlassCard className="p-4">

        {/* TIME FILTERS */}

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Clock size={14} className="text-gray-500 shrink-0" />

          {TIME_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTimeFilter(opt.value)}
              className={`
                chip-toggle shrink-0
                ${timeFilter === opt.value ? "chip-toggle-active" : ""}
              `}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {timeFilter === "custom" &&
            (() => {
              const yearLabel = `trading-journal-${selectedYear}`;
              const minDate = `${selectedYear}-01-01`;
              const maxDate = `${selectedYear}-12-31`;

              return (
                <motion.div
                  initial={{
                    height: 0,
                    opacity: 0,
                  }}
                  animate={{
                    height: "auto",
                    opacity: 1,
                  }}
                  exit={{
                    height: 0,
                    opacity: 0,
                  }}
                  transition={{
                    duration: 0.25,
                  }}
                  className="overflow-hidden"
                >
                  <div
                    className="
                      mt-4
                      pt-4
                      border-t border-white/[0.06]
                    "
                  >

                    {/* HEADER */}

                    <div
                      className="
                        flex items-center
                        justify-between
                        gap-4
                        flex-wrap
                        mb-4
                      "
                    >

                      <div className="flex items-center gap-3">
                        <div
                          className="
                            w-9 h-9
                            rounded-2xl
                            bg-emerald-500/10
                            border border-emerald-500/20
                            flex items-center justify-center
                          "
                        >
                          <CalendarDays
                            size={15}
                            className="text-emerald-400"
                          />
                        </div>

                        <div>
                          <p
                            className="
                              text-sm
                              font-semibold
                              text-white
                              tracking-wide
                            "
                          >
                            Custom Date Range
                          </p>

                          <p
                            className="
                              text-[11px]
                              text-gray-500
                            "
                          >
                            Current Vault:{" "}
                            <span
                              className="
                                text-emerald-400
                                font-medium
                              "
                            >
                              {yearLabel}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div
                        className="
                          px-3 py-1.5
                          rounded-full
                          bg-cyan-500/10
                          border border-cyan-500/20
                          text-[10px]
                          text-cyan-300
                          font-semibold
                          tracking-wide
                        "
                      >
                        {minDate} → {maxDate}
                      </div>
                    </div>

                    {/* DATE INPUTS */}

                    <div
                      className="
                        flex flex-wrap
                        items-center
                        gap-4
                      "
                    >

                      {/* FROM */}

                      <div className="flex flex-col gap-1.5">

                        <label
                          className="
                            text-[10px]
                            uppercase
                            tracking-wider
                            text-gray-500
                            font-semibold
                          "
                        >
                          From
                        </label>

                        <input
                          type="date"
                          min={minDate}
                          max={maxDate}
                          value={customDateFrom}
                          onChange={(e) => {

                            let value = e.target.value;

                            if (value < minDate) {
                              value = minDate;
                            }

                            if (value > maxDate) {
                              value = maxDate;
                            }

                            setCustomDateFrom(value);

                            /*
                            Preserve single day behavior
                            */

                            if (
                              !customDateTo ||
                              customDateFrom === customDateTo
                            ) {
                              setCustomDateTo(value);
                            }
                          }}
                          className="
                            input-premium
                            !w-auto
                          "
                        />
                      </div>

                      <div
                        className="
                          pt-5
                          text-gray-600
                          text-sm
                        "
                      >
                        →
                      </div>

                      {/* TO */}

                      <div className="flex flex-col gap-1.5">

                        <label
                          className="
                            text-[10px]
                            uppercase
                            tracking-wider
                            text-gray-500
                            font-semibold
                          "
                        >
                          To
                        </label>

                        <input
                          type="date"
                          disabled={!customDateFrom}
                          min={customDateFrom || minDate}
                          max={maxDate}
                          value={customDateTo}
                          onChange={(e) => {

                            let value = e.target.value;

                            if (
                              customDateFrom &&
                              value < customDateFrom
                            ) {
                              value = customDateFrom;
                            }

                            if (value < minDate) {
                              value = minDate;
                            }

                            if (value > maxDate) {
                              value = maxDate;
                            }

                            setCustomDateTo(value);
                          }}
                          className={`
                            input-premium
                            !w-auto

                            ${
                              !customDateFrom
                                ? `
                                  opacity-40
                                  cursor-not-allowed
                                `
                                : ""
                            }
                          `}
                        />
                      </div>

                      {/* SINGLE DAY MODE */}

                      {customDateFrom &&
                        customDateTo &&
                        customDateFrom === customDateTo && (
                          <div
                            className="
                              flex items-center
                              pt-5
                            "
                          >
                            <span
                              className="
                                h-[42px]
                                inline-flex
                                items-center
                                px-3
                                rounded-xl
                                text-[11px]
                                font-semibold
                                bg-emerald-500/10
                                border border-emerald-500/20
                                text-emerald-300
                                whitespace-nowrap
                              "
                            >
                              Single Day Mode
                            </span>
                          </div>
                        )}

                      {/* CLEAR */}

                      {(customDateFrom || customDateTo) && (
                        <div
                          className="
                            flex items-center
                            pt-5
                          "
                        >
                          <button
                            onClick={() => {
                              setCustomDateFrom("");
                              setCustomDateTo("");
                            }}
                            className="
                              h-[42px]
                              inline-flex
                              items-center
                              gap-1.5
                              px-3
                              rounded-xl
                              border border-white/[0.06]
                              bg-white/[0.02]
                              text-xs
                              text-gray-400
                              hover:text-rose-300
                              hover:border-rose-500/20
                              hover:bg-rose-500/5
                              transition-all duration-200
                            "
                          >
                            <X size={12} />
                            Clear
                          </button>
                        </div>
                      )}
                    </div>

                    {/* MONTH QUICK FILTERS */}

                    <div
                      className="
                        flex items-center
                        gap-2
                        overflow-x-auto
                        pt-4
                        
                        border-t border-white/[0.06]
                      "
                    >

                      <span
                        className="
                          text-[10px]
                          uppercase
                          tracking-widest
                          text-gray-600
                          font-semibold
                          whitespace-nowrap
                          pr-1
                        "
                      >
                        Quick Months
                      </span>

                      {[
                        "Jan",
                        "Feb",
                        "Mar",
                        "Apr",
                        "May",
                        "Jun",
                        "Jul",
                        "Aug",
                        "Sep",
                        "Oct",
                        "Nov",
                        "Dec",
                      ].map((label, index) => {

                        const month = index + 1;

                        const monthStr =
                          String(month).padStart(2, "0");

                        const active =
                          customDateFrom?.slice(5, 7) === monthStr &&
                          customDateTo?.slice(5, 7) === monthStr;

                        return (
                          <button
                            key={label}
                            onClick={() => {

                              const start =
                                `${selectedYear}-${monthStr}-01`;

                              const end =
                                new Date(
                                  Number(selectedYear),
                                  month,
                                  0
                                )
                                  .toISOString()
                                  .split("T")[0];

                              setCustomDateFrom(start);

                              setCustomDateTo(end);
                            }}
                            className={`
                              chip-toggle shrink-0

                              ${
                                active
                                  ? "chip-toggle-active"
                                  : ""
                              }
                            `}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    {/* FOOTER */}

                    <div
                      className="
                        mt-4
                        flex items-center gap-2
                        text-[11px]
                        text-gray-500
                      "
                    >
                      <div
                        className="
                          w-1.5 h-1.5
                          rounded-full
                          bg-emerald-400
                        "
                      />

                      Date filtering is restricted to the currently loaded encrypted
                      journal file.
                    </div>
                  </div>
                </motion.div>
              );
            })()}
        </AnimatePresence>
      </GlassCard>



      {/* Search, Sort & Advanced Filters Toggle */}
      <GlassCard className="p-4">
        <div className="flex gap-3 items-center">
          <Search size={18} className="text-gray-500" />
          <div className="relative flex-1">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search instruments, reasons, notes, emotions..."
              className="input-premium"
            />
          </div>
          <Select options={SORT_OPTIONS} value={sortBy} onChange={e => setSortBy(e.target.value as SortOption)} className="w-36 text-xs" />
          <Button variant="secondary" size="sm" onClick={() => setShowFilters(!showFilters)} className="gap-1.5">
            <Filter size={14} />
            <span className="hidden sm:inline">Filters</span>
            {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </Button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  <Select label="Instrument" options={[{ value: '', label: 'All' }, ...uniquePairs.map(p => ({ value: p, label: p }))]} value={filterPair} onChange={e => setFilterPair(e.target.value)} />
                  <Select label="Session" options={[{ value: '', label: 'All' }, ...SESSIONS.map(s => ({ value: s, label: s }))]} value={filterSession} onChange={e => setFilterSession(e.target.value)} />
                  <Select label="Direction" options={[{ value: '', label: 'All' }, ...DIRECTIONS.map(d => ({ value: d, label: d }))]} value={filterDirection} onChange={e => setFilterDirection(e.target.value)} />
                  <Select label="Outcome" options={[{ value: '', label: 'All' }, ...OUTCOMES.map(o => ({ value: o, label: o }))]} value={filterOutcome} onChange={e => setFilterOutcome(e.target.value)} />
                  <Select label="Timeframe" options={[{ value: '', label: 'All' }, ...TIMEFRAMES.map(t => ({ value: t, label: t }))]} value={filterTimeframe} onChange={e => setFilterTimeframe(e.target.value)} />
                  <Select label="Emotion" options={[{ value: '', label: 'All' }, ...EMOTIONS.map(e => ({ value: e, label: `${EMOTION_EMOJIS[e]} ${e}` }))]} value={filterEmotion} onChange={e => setFilterEmotion(e.target.value)} />
                  <Select label="Win/Loss" options={[{ value: '', label: 'All' }, { value: 'wins', label: 'Wins Only' }, { value: 'losses', label: 'Losses Only' }]} value={filterWinLossOnly} onChange={e => setFilterWinLossOnly(e.target.value)} />
                </div>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors">
                    <X size={12} /> Clear all filters
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>

      {/* Trade Cards */}
      {displayedTrades.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <p className="text-gray-500 text-sm">No trades found. Add your first trade to get started.</p>
        </GlassCard>
      ) : (
        <>
          {/* Results summary bar */}
          {displayedTrades.length > 0 && (
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500">
                  Showing <span className="text-gray-300 font-semibold">{displayedTrades.length}</span> trade{displayedTrades.length !== 1 ? 's' : ''}
                </span>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="text-[10px] text-rose-400/70 hover:text-rose-300 font-semibold flex items-center gap-1 transition-colors">
                    <X size={9} /> Clear filters
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                {(() => {
                  const totalPnl = displayedTrades.reduce((s, t) => s + t.pnl, 0);
                  const wins = displayedTrades.filter(t => t.outcome === 'Win').length;
                  const losses = displayedTrades.filter(t => t.outcome === 'Loss').length;
                  return (
                    <>
                      <span className={`text-xs font-mono font-bold ${totalPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {totalPnl >= 0 ? '+' : ''}{formatCurrency(totalPnl)}
                      </span>
                      <span className="text-gray-700">·</span>
                      <span className="text-[10px] text-emerald-400/70 font-semibold">{wins}W</span>
                      <span className="text-[10px] text-gray-600">/</span>
                      <span className="text-[10px] text-rose-400/70 font-semibold">{losses}L</span>
                    </>
                  );
                })()}
              </div>
            </div>
          )}
          <div className="space-y-2">
          <AnimatePresence>
            {displayedTrades.map(trade => {
              const accent = trade.outcome === 'Win' ? 'win' : trade.outcome === 'Loss' ? 'loss' : 'be';
              return (
              <motion.div key={trade.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }} layout>
                <GlassCard hover accent={accent} className="p-4 pl-5" onClick={() => setMode({ kind: 'view', trade })}>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <PairLogo pair={trade.pair} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-[15px] tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>{trade.pair}</span>
                          <span className={outcomeBadge(trade.outcome)}>{outcomeIcon(trade.outcome)} {trade.outcome}</span>
                          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded">{trade.direction}</span>
                          <span className="text-base" title={trade.emotion}>{EMOTION_EMOJIS[trade.emotion]}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-500 font-medium">
                          <span className="flex items-center gap-1"><CalendarDays size={10} />{trade.date}</span>
                          <span className="text-gray-600">·</span>
                          <span>{trade.session}</span>
                          <span className="text-gray-600">·</span>
                          <span className="text-cyan-400/70 font-mono">{trade.timeframe}</span>
                          {trade.screenshots.length > 0 && <><span className="text-gray-600">·</span><span className="text-gray-400">{trade.screenshots.length} img</span></>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right shrink-0">
                        <div className={`font-bold text-base ${trade.pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`} style={{ fontFamily: 'Space Grotesk', fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(trade.pnl)}</div>
                        <div className={`text-[11px] font-mono font-semibold ${trade.rMultiple >= 0 ? 'text-emerald-400/70' : 'text-rose-400/70'}`}>{formatR(trade.rMultiple)}</div>
                      </div>
                      <div className="flex gap-0.5 shrink-0 opacity-40 group-hover/trade:opacity-80 hover:!opacity-100 transition-opacity duration-200">
                        <button onClick={e => { e.stopPropagation(); setMode({ kind: 'view', trade }); }} className="p-2 rounded-lg hover:bg-white/[0.06] text-gray-400 hover:text-white transition-colors" title="View"><Eye size={14} /></button>
                        <button onClick={e => { e.stopPropagation(); setMode({ kind: 'edit', trade }); }} className="p-2 rounded-lg hover:bg-white/[0.06] text-gray-400 hover:text-emerald-300 transition-colors" title="Edit"><Edit3 size={14} /></button>
                        <button onClick={e => { e.stopPropagation(); handleInstantDelete(trade); }} className="p-2 rounded-lg hover:bg-white/[0.06] text-gray-400 hover:text-rose-300 transition-colors" title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            );})}
          </AnimatePresence>
        </div>
        </>
      )}
    </div>
  );
}

interface MobileTradeCardProps {
  trade: Trade;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function MobileTradeCard({ trade, onView, onEdit, onDelete }: MobileTradeCardProps) {
  const badgeCls = trade.outcome === 'Win' ? 'chip-base chip-emerald' : trade.outcome === 'Loss' ? 'chip-base chip-rose' : 'chip-base chip-neutral';
  const outcomeIcon = trade.outcome === 'Win' ? <TrendingUp size={10} /> : trade.outcome === 'Loss' ? <TrendingDown size={10} /> : <Minus size={10} />;
  const accentShadow = trade.outcome === 'Win' ? 'inset 3px 0 0 rgba(16,185,129,0.8), 0 12px 40px -20px rgba(0,0,0,0.7)' : trade.outcome === 'Loss' ? 'inset 3px 0 0 rgba(244,63,94,0.8), 0 12px 40px -20px rgba(0,0,0,0.7)' : 'inset 3px 0 0 rgba(255,255,255,0.12), 0 12px 40px -20px rgba(0,0,0,0.7)';

  return (
    <motion.div
      whileTap={{ scale: 0.985 }}
      onClick={onView}
      className="trade-card-premium overflow-hidden"
      style={{ boxShadow: accentShadow }}
    >
      <div className="p-4">
        {/* Top row: logo + pair + outcome + pnl */}
        <div className="flex items-center gap-3">
          <PairLogo pair={trade.pair} size="md" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[15px] font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{trade.pair}</span>
              <span className={badgeCls}>{outcomeIcon} {trade.outcome}</span>
              <span className="text-base leading-none">{EMOTION_EMOJIS[trade.emotion]}</span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500 font-medium flex-wrap">
              <span>{trade.date}</span>
              <span className="text-gray-700">·</span>
              <span>{trade.session}</span>
              <span className="text-gray-700">·</span>
              <span className="text-cyan-400/70 font-mono">{trade.timeframe}</span>
              <span className="text-gray-700">·</span>
              <span className={`uppercase text-[9.5px] font-semibold tracking-wide ${trade.direction === 'Buy' ? 'text-emerald-400/80' : trade.direction === 'Sell' ? 'text-rose-400/80' : 'text-gray-500'}`}>{trade.direction}</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className={`text-base font-bold font-mono ${trade.pnl >= 0 ? 'text-emerald-300' : 'text-rose-300'}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formatCurrency(trade.pnl)}
            </div>
            <div className={`text-[11px] font-mono font-semibold mt-0.5 ${trade.rMultiple >= 0 ? 'text-emerald-400/70' : 'text-rose-400/70'}`}>
              {formatR(trade.rMultiple)}
            </div>
          </div>
        </div>

        {/* Action row */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/[0.05]">
          <button
            onClick={e => { e.stopPropagation(); onEdit(); }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-semibold text-gray-400 bg-white/[0.03] border border-white/[0.06] hover:border-emerald-500/25 hover:text-emerald-300 hover:bg-emerald-500/[0.06] active:bg-emerald-500/10 active:text-emerald-300 active:border-emerald-500/20 transition-all duration-200"
          >
            <Edit3 size={12} /> Edit
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete(); }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-semibold text-gray-400 bg-white/[0.03] border border-white/[0.06] hover:border-rose-500/25 hover:text-rose-300 hover:bg-rose-500/[0.06] active:bg-rose-500/10 active:text-rose-300 active:border-rose-500/20 transition-all duration-200"
          >
            <Trash2 size={12} /> Delete
          </button>
        </div>
      </div>
    </motion.div>
  );
}
