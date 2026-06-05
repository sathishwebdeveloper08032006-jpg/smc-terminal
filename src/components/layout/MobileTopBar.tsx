import { useRef, useState, useEffect, useMemo } from 'react';
import { Shield, Lock, ChevronDown, X, Download, Wrench, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useJournal } from '../../context/JournalContext';

interface MobileTopBarProps {
  onToolsPage: () => void;
  onLockPress: () => void;
}

export function MobileTopBar({ onToolsPage, onLockPress }: MobileTopBarProps) {
  const {
    selectedYear, setSelectedYear,
    view, isLocked, exportJournal, journalData,
  } = useJournal();

  const [showPicker, setShowPicker] = useState(false);
  const yearListRef = useRef<HTMLDivElement>(null);

  const currentYearNum = new Date().getFullYear();
  const allYears = useMemo(
    () => Array.from({ length: 31 }, (_, i) => String(currentYearNum - 15 + i)),
    [currentYearNum]
  );

  const goPrevYear = () => {
    const y = Number(selectedYear) - 1;
    setSelectedYear(String(y));
  };

  const goNextYear = () => {
    const y = Number(selectedYear) + 1;
    setSelectedYear(String(y));
  };

  // Auto-scroll to selected year when picker opens
  useEffect(() => {
    if (!showPicker || !yearListRef.current) return;
    const activeBtn = yearListRef.current.querySelector(
      `[data-year="${selectedYear}"]`
    ) as HTMLElement | null;
    if (activeBtn) {
      activeBtn.scrollIntoView({ block: 'center', behavior: 'auto' });
    }
  }, [showPicker, selectedYear]);

  return (
    <>
      <header className="mobile-top-bar">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="absolute inset-0 bg-emerald-500/30 blur-lg rounded-xl" />
            <div className="relative p-2 bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 rounded-xl border border-emerald-400/30 shadow-[0_0_20px_-6px_rgba(16,185,129,0.4)]">
              <Shield size={16} className="text-emerald-300" strokeWidth={2.2} />
            </div>
          </div>
          <div>
            <h1 className="text-[13px] font-bold text-white leading-tight hidden sm:block" style={{ fontFamily: 'Space Grotesk, sans-serif' }} >
              SMC <span className="text-emerald-400">/</span> Terminal
            </h1>
          </div>
        </div>

        {/* Year pill with prev/next */}
        <div className="flex items-center gap-0.5">
          <button
            onClick={goPrevYear}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 active:text-emerald-300 active:bg-white/[0.04] transition-colors"
            title="Previous year"
          >
            <ChevronLeft size={14} />
          </button>
          <motion.button
            key={selectedYear}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setShowPicker(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] active:bg-emerald-500/10 active:border-emerald-500/20 transition-colors"
          >
            <span className="text-[11px] font-semibold text-emerald-300" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Vault {selectedYear}
            </span>
            <ChevronDown size={10} className="text-gray-500" />
          </motion.button>
          <button
            onClick={goNextYear}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 active:text-emerald-300 active:bg-white/[0.04] transition-colors"
            title="Next year"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          {isLocked && view !== "loading" && view !== "dashboard" && (
            <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-amber-500/10 border border-amber-500/20">
                <Lock size={14} className="text-amber-300" />
            </div> 
          )}
          
          {view === 'dashboard' && (
            <>
              {!isLocked && journalData && (
                <button
                  onClick={exportJournal}
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/[0.04] border border-white/[0.08] text-gray-400 active:bg-emerald-500/10 active:border-emerald-500/20 active:text-emerald-300 transition-colors"
                >
                  <Download size={14} />
                </button>
              )}

              <button
                onClick={onToolsPage}
                className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/[0.04] border border-white/[0.08] text-gray-400 active:bg-emerald-500/10 active:border-emerald-500/20 active:text-emerald-300 transition-colors"
              >
                <Wrench size={14} />
              </button>

              <button
                onClick={onLockPress}
                className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/[0.04] border border-white/[0.08] text-gray-400 active:bg-rose-500/10 active:border-rose-500/20 active:text-rose-300 transition-colors"
              >
                <Lock size={14} />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Year picker sheet */}
      <AnimatePresence>
        {showPicker && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPicker(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-[#0d0f1a] border-t border-white/[0.08] rounded-t-2xl"
              style={{ paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}
            >
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 bg-white/20 rounded-full" />
              </div>
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.06]">
                <h2 className="text-[15px] font-semibold text-white">Select Vault Year</h2>
                <button onClick={() => setShowPicker(false)} className="icon-btn w-8 h-8">
                  <X size={14} />
                </button>
              </div>
              <div ref={yearListRef} className="px-5 py-4 max-h-[60vh] overflow-y-auto space-y-1">
                {allYears.map(y => (
                  <button
                    key={y}
                    data-year={y}
                    onClick={() => { setSelectedYear(y); setShowPicker(false); }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold border transition-colors ${
                      y === selectedYear
                        ? 'bg-emerald-500/18 border-emerald-500/35 text-emerald-200'
                        : 'bg-white/[0.03] border-white/[0.08] text-gray-400 active:bg-white/[0.06]'
                    }`}
                  >
                    <span>Vault {y}</span>
                    {y === String(currentYearNum) && (
                      <span className="text-[10px] text-emerald-400/70">Current</span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

