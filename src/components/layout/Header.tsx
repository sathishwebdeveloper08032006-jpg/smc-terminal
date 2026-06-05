import { useRef, useState, useEffect, useMemo } from "react";
import { useJournal } from "../../context/JournalContext";
import {
  Lock,
  Download,
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Wrench,
} from "lucide-react";
import { Button } from "../ui/Button";
import { LockMenu } from "../ui/LockMenu";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  onToolsPage: () => void;
}

export function Header({ onToolsPage }: Props) {
  const {
    selectedYear,
    setSelectedYear,
    isLocked,
    exportJournal,
    lock,
    journalData,
    view,
  } = useJournal();

  const [showLockMenu, setShowLockMenu] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const lockBtnRef = useRef<HTMLDivElement>(null);
  const yearPickerRef = useRef<HTMLDivElement>(null);
  const yearListRef = useRef<HTMLDivElement>(null);

  const handleExportAndLock = async () => {
    await exportJournal();
    lock();
  };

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

  // Close year picker on outside click
  useEffect(() => {
    if (!showYearPicker) return;
    const handleClick = (e: MouseEvent) => {
      if (
        yearPickerRef.current &&
        !yearPickerRef.current.contains(e.target as Node)
      ) {
        setShowYearPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showYearPicker]);

  // Auto-scroll to selected year when picker opens
  useEffect(() => {
    if (!showYearPicker || !yearListRef.current) return;
    const activeBtn = yearListRef.current.querySelector(
      `[data-year="${selectedYear}"]`
    ) as HTMLElement | null;
    if (activeBtn) {
      activeBtn.scrollIntoView({ block: "center", behavior: "auto" });
    }
  }, [showYearPicker, selectedYear]);

  return (
    <>
      <header className="border-b border-white/[0.06] bg-[#05060a]/80 backdrop-blur-2xl sticky top-0 z-40">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
              className="flex items-center gap-3"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-500/30 blur-xl rounded-2xl" />
                <div className="relative p-2.5 bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 rounded-xl border border-emerald-400/30 shadow-[0_0_24px_-6px_rgba(16,185,129,0.45)]">
                  <Shield size={20} className="text-emerald-300" strokeWidth={2.2} />
                </div>
              </div>
              <div>
                <h1
                  className="text-[15px] font-bold text-white tracking-tight leading-tight"
                  style={{ fontFamily: "Space Grotesk, Inter, sans-serif" }}
                >
                  SMC <span className="text-emerald-400">/</span> Terminal
                </h1>
                <p className="text-[9px] text-gray-500 uppercase tracking-[0.2em] font-semibold">
                  Institutional Trading Journal
                </p>
              </div>
            </motion.div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Year Navigator */}
              <div ref={yearPickerRef} className="relative">
                <div className="flex items-center bg-white/[0.04] border border-white/10 rounded-lg overflow-hidden">
                  <button
                    onClick={goPrevYear}
                    className="px-2 py-1.5 text-gray-400 hover:text-emerald-300 hover:bg-white/[0.04] transition-colors"
                    title="Previous year"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  <button
                    onClick={() => setShowYearPicker((v) => !v)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-100 font-medium hover:bg-white/[0.04] transition-colors"
                  >
                    <span className="text-emerald-300">Vault</span>
                    <span>{selectedYear}</span>
                    <ChevronDown
                      size={10}
                      className={`text-gray-500 transition-transform ${
                        showYearPicker ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <button
                    onClick={goNextYear}
                    className="px-2 py-1.5 text-gray-400 hover:text-emerald-300 hover:bg-white/[0.04] transition-colors"
                    title="Next year"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>

                <AnimatePresence>
                  {showYearPicker && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.96 }}
                      transition={{ duration: 0.15, ease: [0.2, 0.7, 0.2, 1] }}
                      className="absolute right-0 top-full mt-2 w-44 bg-[#0b0d14] border border-white/[0.08] rounded-xl shadow-2xl shadow-black/60 overflow-hidden z-50"
                    >
                      <div className="px-3 py-2 border-b border-white/[0.06]">
                        <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
                          Select Year
                        </span>
                      </div>
                      <div
                        ref={yearListRef}
                        className="max-h-64 overflow-y-auto p-2 space-y-0.5 scrollbar-thin"
                      >
                        {allYears.map((y) => (
                          <button
                            key={y}
                            data-year={y}
                            onClick={() => {
                              setSelectedYear(y);
                              setShowYearPicker(false);
                            }}
                            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${
                              y === selectedYear
                                ? "bg-emerald-500/15 text-emerald-200"
                                : "text-gray-300 hover:bg-white/[0.04] hover:text-gray-100"
                            }`}
                          >
                            <span>Vault {y}</span>
                            {y === String(currentYearNum) && (
                              <span className="text-[9px] text-emerald-400/70">
                                Current
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {view === "dashboard" && (
                <div className="status-pill ml-1">
                  <span className="status-dot" />
                  <Shield size={11} strokeWidth={2.5} />
                  Decrypted
                </div>
              )}
              {isLocked && view !== "loading" && view !== "dashboard" && (
                <div className="chip-base chip-amber !text-[10.5px] !py-1 !px-2.5">
                  <Lock size={11} /> Locked
                </div>
              )}

              {view === "dashboard" && !isLocked && journalData && (
                <>
                  <Button variant="ghost" size="sm" onClick={exportJournal}>
                    <Download size={13} />
                    <span className="hidden sm:inline">Export</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="!text-cyan-300 hover:!bg-cyan-500/10"
                    onClick={onToolsPage}
                  >
                    <Wrench size={13} />
                    <span className="hidden sm:inline">Tools</span>
                  </Button>

                  <div className="relative" ref={lockBtnRef}>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowLockMenu((v) => !v)}
                      className="!text-rose-400 hover:!bg-rose-500/10"
                    >
                      <LogOut size={13} />
                      <span className="hidden sm:inline">Lock</span>
                    </Button>
                    <LockMenu
                      isOpen={showLockMenu}
                      onClose={() => setShowLockMenu(false)}
                      onExportLock={handleExportAndLock}
                      onLock={lock}
                      anchorRef={lockBtnRef as React.RefObject<HTMLElement>}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

