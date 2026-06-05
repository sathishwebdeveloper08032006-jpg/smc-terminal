import { useMemo, useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Search,
  Sparkles,
  X,
  ExternalLink,
} from "lucide-react";
import categories from "./categories";
import TOOLS from "./tools";
import type { ToolCategory } from "./types";
import { motion, AnimatePresence } from "framer-motion";

const FAVORITES_KEY = "smc-tool-favorites";

function useFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  const toggle = useCallback((title: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
      } catch { /* noop */ }
      return next;
    });
  }, []);

  return { favorites, toggle };
}

interface Props {
  onBack: () => void;
}

export default function ToolsPage({ onBack }: Props) {
  const [activeCategory, setActiveCategory] = useState<ToolCategory>("all");
  const [search, setSearch] = useState("");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const { favorites, toggle } = useFavorites();

  useEffect(() => {
    if (favorites.size === 0 && showFavoritesOnly) {
      setShowFavoritesOnly(false);
    }
  }, [favorites.size, showFavoritesOnly]);

  const filteredTools = useMemo(() => {
    const base = TOOLS.filter((tool) => {
      const categoryMatch =
        activeCategory === "all" ? true : tool.category === activeCategory;
      const searchMatch = search
        ? tool.title.toLowerCase().includes(search.toLowerCase()) ||
          tool.description.toLowerCase().includes(search.toLowerCase())
        : true;
      const favMatch = showFavoritesOnly ? favorites.has(tool.title) : true;
      return categoryMatch && searchMatch && favMatch;
    });

    return [...base].sort((a, b) => {
      const aFav = favorites.has(a.title) ? 0 : 1;
      const bFav = favorites.has(b.title) ? 0 : 1;
      return aFav - bFav;
    });
  }, [activeCategory, search, showFavoritesOnly, favorites]);

  const categoryLabel =
    categories.find((c) => c.id === activeCategory)?.label ?? "All";

  const hasActiveFilters =
    search !== "" || activeCategory !== "all" || showFavoritesOnly;

  return (
    <div className="min-h-screen px-4 pb-24 pt-6 md:px-8 md:pt-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
        className="max-w-[1700px] mx-auto space-y-6"
      >
        {/* ── BACK + BOOKMARKS ──────────────────────────────── */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <button
            onClick={onBack}
            className="group relative overflow-hidden h-12 px-5 rounded-2xl flex items-center gap-3 border border-white/[0.06] bg-[#050816] text-sm font-medium text-gray-300 transition-all duration-300 hover:border-emerald-500/20 hover:bg-emerald-500/[0.06] hover:text-emerald-300"
          >
            <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-[radial-gradient(circle_at_left,rgba(16,185,129,0.16),transparent_60%)] pointer-events-none" />
            <div className="relative flex items-center gap-3">
              <ArrowLeft
                size={16}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
              <span>Back to Journal</span>
            </div>
          </button>

          {favorites.size > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowFavoritesOnly((v) => !v)}
              className={`h-10 px-4 rounded-2xl flex items-center gap-2 text-xs font-semibold border transition-all duration-300 ${
                showFavoritesOnly
                  ? "bg-amber-500/15 border-amber-500/30 text-amber-300 shadow-[0_0_24px_-8px_rgba(251,191,36,0.4)]"
                  : "bg-white/[0.04] border-white/[0.08] text-gray-400 hover:border-amber-500/20 hover:text-amber-300"
              }`}
            >
              {showFavoritesOnly ? (
                <BookmarkCheck size={14} />
              ) : (
                <Bookmark size={14} />
              )}
              Bookmarked ({favorites.size})
            </motion.button>
          )}
        </div>

        {/* ── HERO ──────────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-[32px] border border-white/[0.06] bg-[#050816] p-5 md:rounded-[40px] md:p-10">
          <motion.div
            animate={{ scale: [1, 1.06, 1], opacity: [0.9, 1, 0.9] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[-140px] left-1/2 -translate-x-1/2 w-[700px] h-[420px] md:top-[-240px] md:w-[1200px] md:h-[700px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22)_0%,rgba(16,185,129,0.10)_30%,transparent_72%)] blur-[90px] md:blur-[120px] pointer-events-none"
          />
          <div className="absolute top-[10%] left-[20%] w-[320px] h-[220px] md:left-[30%] md:w-[700px] md:h-[500px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.16)_0%,transparent_70%)] blur-[70px] md:blur-[100px] pointer-events-none" />
          <div className="absolute bottom-[-120px] right-[-80px] w-[320px] h-[220px] md:bottom-[-180px] md:right-[-120px] md:w-[700px] md:h-[500px] rounded-full bg-[radial-gradient(circle,rgba(14,165,233,0.12)_0%,transparent_70%)] blur-[80px] md:blur-[110px] pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(3,7,18,0.55)_100%)] pointer-events-none" />
          <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:32px_32px] md:bg-[size:34px_34px] pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-emerald-500/10 bg-emerald-500/[0.06] backdrop-blur-xl text-[10px] font-semibold uppercase tracking-[0.24em] text-emerald-300/90 shadow-[0_0_30px_rgba(16,185,129,0.12)] mb-6">
              <Sparkles size={12} />
              Institutional Toolkit
            </div>

            <div className="relative max-w-full">
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[180px] md:w-[900px] md:h-[320px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.20)_0%,transparent_72%)] blur-[60px] md:blur-[90px] pointer-events-none" />

              <h1 className="relative text-[38px] leading-[0.92] font-semibold tracking-[-0.07em] break-words md:text-[72px]">
                <span className="block md:hidden">
                  <span className="block bg-gradient-to-b from-white via-[#eafff8] to-[#a8ffe3] bg-clip-text text-transparent">
                    Institutional
                  </span>
                  <span className="block mt-1 bg-gradient-to-b from-[#7ef7d2] to-[#14d59f] bg-clip-text text-transparent">
                    SMC Terminal
                  </span>
                </span>
                <span className="hidden md:block">
                  <span className="bg-gradient-to-b from-white via-[#eafff8] to-[#a8ffe3] bg-clip-text text-transparent">
                    Institutional
                  </span>
                  <span className="ml-4 bg-gradient-to-b from-[#7ef7d2] to-[#14d59f] bg-clip-text text-transparent">
                    SMC
                  </span>
                  <span className="ml-4 text-white/92">Terminal</span>
                </span>
              </h1>
            </div>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-gray-400 md:mt-6 md:text-base">
              Curated execution systems, institutional charting, macro
              intelligence, session tracking, and professional trading utilities
              integrated into your workflow ecosystem.
            </p>

            <div className="mt-7 flex flex-wrap gap-3 md:mt-8">
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-emerald-500/10 bg-emerald-500/[0.06]">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-medium text-emerald-300">
                  Live Trading Resources
                </span>
              </div>
              <div className="inline-flex items-center px-4 py-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.03] text-xs font-medium text-gray-300">
                Institutional Workflow
              </div>
              <div className="inline-flex items-center px-4 py-2.5 rounded-2xl border border-cyan-500/10 bg-cyan-500/[0.05] text-xs font-medium text-cyan-300">
                Execution Environment
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-white/[0.06] bg-white/[0.03] text-xs font-medium text-gray-400">
                <span className="text-emerald-400 font-bold">{TOOLS.length}</span>{" "}
                Tools Available
              </div>
            </div>
          </div>
        </div>

        {/* ── SEARCH + CATEGORY FILTERS ─────────────────────── */}
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-md">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tools by name or description..."
              className="w-full h-14 rounded-2xl border border-white/[0.06] bg-[#050816] pl-12 pr-12 text-sm text-gray-100 placeholder:text-gray-500 outline-none transition-all duration-300 focus:border-emerald-500/20 focus:bg-emerald-500/[0.03]"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-gray-500 hover:bg-white/[0.05] hover:text-gray-300"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => {
                  setActiveCategory(category.id);
                  setShowFavoritesOnly(false);
                }}
                className={`px-5 py-3 rounded-2xl text-xs font-medium border transition-all duration-300 ${
                  activeCategory === category.id && !showFavoritesOnly
                    ? "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.10)]"
                    : "border-white/[0.06] bg-[#050816] text-gray-400 hover:border-white/[0.10] hover:bg-white/[0.03]"
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── RESULTS BAR ───────────────────────────────────── */}
        <div className="flex items-center justify-between px-1">
          <p className="text-xs text-gray-500 font-medium">
            {showFavoritesOnly ? (
              <span>
                <span className="text-amber-300 font-semibold">
                  {filteredTools.length}
                </span>{" "}
                bookmarked tool{filteredTools.length !== 1 ? "s" : ""}
              </span>
            ) : search || activeCategory !== "all" ? (
              <span>
                <span className="text-emerald-400 font-semibold">
                  {filteredTools.length}
                </span>{" "}
                result{filteredTools.length !== 1 ? "s" : ""} in{" "}
                <span className="text-gray-300">
                  {search ? `"${search}"` : categoryLabel}
                </span>
              </span>
            ) : (
              <span>
                Showing all{" "}
                <span className="text-emerald-400 font-semibold">
                  {TOOLS.length}
                </span>{" "}
                tools
              </span>
            )}
          </p>

          {hasActiveFilters && (
            <button
              onClick={() => {
                setSearch("");
                setActiveCategory("all");
                setShowFavoritesOnly(false);
              }}
              className="text-[11px] text-gray-500 hover:text-gray-300 flex items-center gap-1 transition-colors"
            >
              <X size={11} /> Clear filters
            </button>
          )}
        </div>

        {/* ── EMPTY STATE ───────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {filteredTools.length === 0 && (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center mb-4">
                <Search size={24} className="text-gray-600" />
              </div>
              <p className="text-base font-semibold text-gray-300">
                No tools found
              </p>
              <p className="text-sm text-gray-500 mt-1 max-w-xs">
                {showFavoritesOnly
                  ? "No bookmarked tools match your current filters."
                  : `No tools match "${search}" in ${categoryLabel}.`}
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory("all");
                  setShowFavoritesOnly(false);
                }}
                className="mt-5 px-5 py-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] text-xs font-semibold text-emerald-300 hover:bg-emerald-500/[0.10] transition-colors"
              >
                Clear filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── TOOL GRID ─────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <AnimatePresence>
            {filteredTools.map((tool, index) => {
              const Icon = tool.icon;
              const isFavorite = favorites.has(tool.title);

              return (
                <motion.div
                  key={tool.title}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  className={`relative overflow-hidden rounded-[32px] border bg-[#050816] p-6 transition-all duration-500 hover:-translate-y-1 hover:scale-[1.01] hover:bg-[#07101f] hover:shadow-[0_0_60px_rgba(16,185,129,0.08)] group ${
                    isFavorite
                      ? "border-amber-500/20 shadow-[0_0_40px_-16px_rgba(251,191,36,0.3)]"
                      : "border-white/[0.06] hover:border-emerald-500/20"
                  }`}
                >
                  {/* Hover glows */}
                  <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.12),transparent_38%)] pointer-events-none" />
                  <div className="absolute bottom-0 left-0 right-0 h-32 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(circle_at_bottom,rgba(14,165,233,0.10),transparent_55%)] pointer-events-none" />

                  {/* Image */}
                  <div className="relative h-44 overflow-hidden rounded-2xl mb-5">
                    <img
                      src={tool.image}
                      alt={tool.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-[#050816]/20 to-transparent" />

                    {/* Category badge */}
                    <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full border border-white/[0.08] bg-black/40 backdrop-blur-xl text-[10px] uppercase tracking-[0.18em] text-gray-200">
                      {tool.category === "prop" ? "Prop Firm" : tool.category}
                    </div>

                    {/* External link indicator */}
                    <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 backdrop-blur-xl border border-white/[0.08] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <ExternalLink size={11} className="text-gray-300" />
                    </div>

                    {/* Bookmark button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggle(tool.title);
                      }}
                      className={`absolute bottom-3 right-3 w-8 h-8 rounded-xl flex items-center justify-center border backdrop-blur-xl transition-all duration-300 ${
                        isFavorite
                          ? "bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.3)]"
                          : "bg-black/40 border-white/[0.08] text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-amber-500/15 hover:border-amber-500/30 hover:text-amber-300"
                      }`}
                      title={isFavorite ? "Remove bookmark" : "Bookmark this tool"}
                    >
                      {isFavorite ? (
                        <BookmarkCheck size={14} />
                      ) : (
                        <Bookmark size={14} />
                      )}
                    </button>

                    {/* Tool icon */}
                    <div className="absolute left-4 bottom-4 w-12 h-12 rounded-2xl flex items-center justify-center border border-white/[0.08] bg-black/40 backdrop-blur-xl text-emerald-300">
                      <Icon size={20} />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-2xl font-semibold tracking-tight text-gray-100">
                      {tool.title}
                    </h3>
                    {isFavorite && (
                      <span className="shrink-0 mt-1.5 px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider bg-amber-500/10 border border-amber-500/20 text-amber-400">
                        Saved
                      </span>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-gray-400 min-h-[72px]">
                    {tool.description}
                  </p>

                  {/* Open button */}
                  <button
                    onClick={() =>
                      window.open(tool.url, "_self", "noopener,noreferrer")
                    }
                    className="relative overflow-hidden mt-8 h-12 w-full rounded-2xl flex items-center justify-center gap-2 border border-white/[0.06] bg-white/[0.03] text-sm font-medium text-gray-200 transition-all duration-300 hover:border-emerald-500/20 hover:bg-emerald-500/[0.08] hover:text-emerald-300 before:absolute before:inset-0 before:translate-x-[-120%] before:bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.08),transparent)] hover:before:translate-x-[120%] before:transition-transform before:duration-1000"
                  >
                    <span className="relative z-10">Open Tool</span>
                    <ArrowUpRight size={16} className="relative z-10" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
