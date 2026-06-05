import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, CalendarDays } from 'lucide-react';
import { SESSIONS, DIRECTIONS, OUTCOMES, TIMEFRAMES, EMOTIONS, EMOTION_EMOJIS } from '../../types/journal';
import type { Emotion } from '../../types/journal';
import { useJournal  } from '../../context/JournalContext';
import type {TimeFilter} from '../../context/JournalContext';

type SortOption = 'newest' | 'oldest' | 'highestR' | 'lowestR' | 'highestProfit' | 'lowestProfit' | 'highestRisk' | 'lowestRisk' | 'pairAZ' | 'pairZA';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'highestR', label: 'Highest R' },
  { value: 'lowestR', label: 'Lowest R' },
  { value: 'highestProfit', label: 'Most Profitable' },
  { value: 'lowestProfit', label: 'Least Profitable' },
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
  { value: 'custom', label: 'Custom Range' },
];

interface MobileFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  filterPair: string; setFilterPair: (v: string) => void;
  filterSession: string; setFilterSession: (v: string) => void;
  filterDirection: string; setFilterDirection: (v: string) => void;
  filterOutcome: string; setFilterOutcome: (v: string) => void;
  filterTimeframe: string; setFilterTimeframe: (v: string) => void;
  filterEmotion: string; setFilterEmotion: (v: string) => void;
  filterWinLossOnly: string; setFilterWinLossOnly: (v: string) => void;
  sortBy: SortOption; setSortBy: (v: SortOption) => void;
  uniquePairs: string[];
  onClear: () => void;
}

export function MobileFilterSheet({
  isOpen, onClose,
  filterPair, setFilterPair,
  filterSession, setFilterSession,
  filterDirection, setFilterDirection,
  filterOutcome, setFilterOutcome,
  filterTimeframe, setFilterTimeframe,
  filterEmotion, setFilterEmotion,
  filterWinLossOnly, setFilterWinLossOnly,
  sortBy, setSortBy,
  uniquePairs, onClear,
}: MobileFilterSheetProps) {
  const { timeFilter, setTimeFilter, customDateFrom, setCustomDateFrom, customDateTo, setCustomDateTo, selectedYear } = useJournal();

  const hasFilters = filterPair || filterSession || filterDirection || filterOutcome || filterTimeframe || filterEmotion || filterWinLossOnly || timeFilter !== 'all';

  const yearLabel = `trading-journal-${selectedYear}`;
  const minDate = `${selectedYear}-01-01`;
  const maxDate = `${selectedYear}-12-31`;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-[#0d0f1a]/98 backdrop-blur-2xl border-t border-white/[0.08] rounded-t-2xl"
            style={{ maxHeight: '85vh', paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-white/20 rounded-full" />
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.06]">
              <div>
                <h2 className="text-[15px] font-semibold text-white">Filters & Sort</h2>
                {hasFilters && <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider mt-0.5">Filters active</p>}
              </div>
              <div className="flex items-center gap-2">
                {hasFilters && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { onClear(); setTimeFilter('all'); setCustomDateFrom(''); setCustomDateTo(''); }}
                    className="text-[11px] font-semibold text-rose-400 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/15 transition-colors hover:bg-rose-500/15"
                  >
                    Clear all
                  </motion.button>
                )}
                <button onClick={onClose} className="icon-btn w-8 h-8">
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-5 py-4 space-y-5 custom-scrollbar" style={{ maxHeight: 'calc(85vh - 90px)' }}>

              {/* Time filter */}
              <FilterSection label="Time Range" delay={0}>
                <div className="flex gap-2 flex-wrap">
                  {TIME_FILTER_OPTIONS.map(opt => (
                    <ToggleChip
                      key={opt.value}
                      label={opt.label}
                      active={timeFilter === opt.value}
                      onClick={() => setTimeFilter(opt.value)}
                    />
                  ))}
                </div>

                {/* Custom date range */}
                <AnimatePresence>
                  {timeFilter === "custom" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 pt-4 border-t border-white/[0.06]">

                        {/* HEADER */}

                        <div className="flex items-center justify-between gap-3 flex-wrap mb-4">

                          <div className="flex items-center gap-3">

                            <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                              <CalendarDays size={15} className="text-emerald-400" />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-white">
                                Custom Date Range
                              </p>

                              <p className="text-[10px] text-gray-500">
                                Current Vault:{" "}
                                <span className="text-emerald-400 font-medium">
                                  {yearLabel}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[10px] text-cyan-300 font-semibold tracking-wide">
                            {minDate} → {maxDate}
                          </div>
                        </div>

                        {/* DATE INPUTS */}

                        <div className="flex flex-col gap-3">

                          {/* FROM */}

                          <div className="flex flex-col gap-1.5">

                            <label className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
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
                                Preserve single-day behavior
                                */

                                if (
                                  !customDateTo ||
                                  customDateFrom === customDateTo
                                ) {
                                  setCustomDateTo(value);
                                }
                              }}
                              className="input-premium w-full"
                            />
                          </div>

                          {/* TO */}

                          <div className="flex flex-col gap-1.5">

                            <label className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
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
                                input-premium w-full

                                ${
                                  !customDateFrom
                                    ? "opacity-40 cursor-not-allowed"
                                    : ""
                                }
                              `}
                            />
                          </div>

                          {/* SINGLE DAY MODE */}

                          {customDateFrom &&
                            customDateTo &&
                            customDateFrom === customDateTo && (
                              <div className="flex items-center">
                                <span
                                  className="
                                    h-[40px]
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
                            <button
                              onClick={() => {
                                setCustomDateFrom("");
                                setCustomDateTo("");
                              }}
                              className="
                                h-[42px]
                                inline-flex
                                items-center
                                justify-center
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
                              Clear Range
                            </button>
                          )}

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
                                    flex items-center
                                    justify-center
                                    px-3 py-2
                                    rounded-xl
                                    border
                                    text-[11px]
                                    font-semibold
                                    whitespace-nowrap
                                    transition-all duration-200

                                    ${
                                      active
                                        ? `
                                          bg-emerald-500/12
                                          border-emerald-500/30
                                          text-emerald-200
                                          shadow-[0_0_16px_-6px_rgba(16,185,129,0.25)]
                                        `
                                        : `
                                          bg-white/[0.03]
                                          border-white/[0.08]
                                          text-gray-400
                                          hover:bg-white/[0.05]
                                          hover:border-white/[0.12]
                                        `
                                    }
                                  `}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* FOOTER */}

                        <div className="mt-4 flex items-center gap-2 text-[11px] text-gray-500">

                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />

                          Date filtering is restricted to the currently loaded encrypted
                          journal file.
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </FilterSection>

              {/* Sort */}
              <FilterSection label="Sort By" delay={0.05}>
                <div className="grid grid-cols-2 gap-2">
                  {SORT_OPTIONS.map(opt => (
                    <ToggleChip
                      key={opt.value}
                      label={opt.label}
                      active={sortBy === opt.value}
                      onClick={() => setSortBy(opt.value)}
                    />
                  ))}
                </div>
              </FilterSection>

              {/* Outcome */}
              <FilterSection label="Outcome" delay={0.1}>
                <div className="flex gap-2 flex-wrap">
                  <ToggleChip label="All" active={!filterOutcome && !filterWinLossOnly} onClick={() => { setFilterOutcome(''); setFilterWinLossOnly(''); }} />
                  <ToggleChip label="Wins Only" active={filterWinLossOnly === 'wins'} color="emerald" onClick={() => { setFilterWinLossOnly('wins'); setFilterOutcome(''); }} />
                  <ToggleChip label="Losses Only" active={filterWinLossOnly === 'losses'} color="rose" onClick={() => { setFilterWinLossOnly('losses'); setFilterOutcome(''); }} />
                  {OUTCOMES.map(o => (
                    <ToggleChip key={o} label={o} active={filterOutcome === o} onClick={() => { setFilterOutcome(filterOutcome === o ? '' : o); setFilterWinLossOnly(''); }} />
                  ))}
                </div>
              </FilterSection>

              {/* Session */}
              <FilterSection label="Session" delay={0.15}>
                <div className="flex gap-2 flex-wrap">
                  <ToggleChip label="All" active={!filterSession} onClick={() => setFilterSession('')} />
                  {SESSIONS.map(s => (
                    <ToggleChip key={s} label={s} active={filterSession === s} onClick={() => setFilterSession(filterSession === s ? '' : s)} />
                  ))}
                </div>
              </FilterSection>

              {/* Direction */}
              <FilterSection label="Direction" delay={0.2}>
                <div className="flex gap-2 flex-wrap">
                  <ToggleChip label="All" active={!filterDirection} onClick={() => setFilterDirection('')} />
                  {DIRECTIONS.map(d => (
                    <ToggleChip
                      key={d}
                      label={d}
                      active={filterDirection === d}
                      color={d === 'Buy' ? 'emerald' : d === 'Sell' ? 'rose' : undefined}
                      onClick={() => setFilterDirection(filterDirection === d ? '' : d)}
                    />
                  ))}
                </div>
              </FilterSection>

              {/* Timeframe */}
              <FilterSection label="Timeframe" delay={0.25}>
                <div className="flex gap-2 flex-wrap">
                  <ToggleChip label="All" active={!filterTimeframe} onClick={() => setFilterTimeframe('')} />
                  {TIMEFRAMES.map(tf => (
                    <ToggleChip key={tf} label={tf} active={filterTimeframe === tf} onClick={() => setFilterTimeframe(filterTimeframe === tf ? '' : tf)} />
                  ))}
                </div>
              </FilterSection>

              {/* Instrument */}
              {uniquePairs.length > 0 && (
                <FilterSection label="Instrument" delay={0.3}>
                  <div className="flex gap-2 flex-wrap">
                    <ToggleChip label="All" active={!filterPair} onClick={() => setFilterPair('')} />
                    {uniquePairs.map(p => (
                      <ToggleChip key={p} label={p} active={filterPair === p} onClick={() => setFilterPair(filterPair === p ? '' : p)} />
                    ))}
                  </div>
                </FilterSection>
              )}

              {/* Emotion */}
              <FilterSection label="Emotion" delay={0.35}>
                <div className="flex gap-2 flex-wrap">
                  <ToggleChip label="All" active={!filterEmotion} onClick={() => setFilterEmotion('')} />
                  {EMOTIONS.map(e => (
                    <ToggleChip
                      key={e}
                      label={`${EMOTION_EMOJIS[e as Emotion]} ${e}`}
                      active={filterEmotion === e}
                      onClick={() => setFilterEmotion(filterEmotion === e ? '' : e)}
                    />
                  ))}
                </div>
              </FilterSection>

              <div className="h-2" />
            </div>

            <div className="px-5 pb-4 pt-3 border-t border-white/[0.06]">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onClose}
                className="w-full h-12 rounded-xl bg-gradient-to-b from-emerald-400/20 to-emerald-500/10 border border-emerald-400/30 text-emerald-300 font-semibold text-[15px] shadow-[0_0_30px_rgba(16,185,129,0.12)] transition-all duration-300 hover:shadow-[0_0_40px_rgba(16,185,129,0.2)] hover:border-emerald-400/40"
              >
                Apply Filters
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function FilterSection({ label, delay, children }: { label: string; delay: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <p className="eyebrow mb-2.5">{label}</p>
      {children}
    </motion.div>
  );
}

function ToggleChip({ label, active, color, onClick }: { label: string; active: boolean; color?: 'emerald' | 'rose'; onClick: () => void }) {
  const activeColor = color === 'emerald' ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300 shadow-[0_0_16px_-6px_rgba(16,185,129,0.3)]' :
    color === 'rose' ? 'bg-rose-500/15 border-rose-500/35 text-rose-300 shadow-[0_0_16px_-6px_rgba(244,63,94,0.3)]' :
    'bg-emerald-500/12 border-emerald-500/30 text-emerald-200 shadow-[0_0_16px_-6px_rgba(16,185,129,0.25)]';

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[12px] font-semibold transition-all duration-200 ${
        active
          ? activeColor
          : 'bg-white/[0.03] border-white/[0.08] text-gray-400 hover:bg-white/[0.05] hover:border-white/[0.12]'
      }`}
    >
      {active && <Check size={11} />}
      {label}
    </motion.button>
  );
}
