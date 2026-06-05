import { motion, AnimatePresence } from 'framer-motion';
import type { LucideProps } from 'lucide-react';
import { LayoutDashboard, List, BarChart3, CalendarDays, Settings } from 'lucide-react';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';

export type MobileTab = 'dashboard' | 'trades' | 'analytics' | 'calendar' | 'settings';

interface BottomNavProps {
  activeTab: MobileTab;
  onChange: (tab: MobileTab) => void;
}

type LucideIcon = ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>;

const TABS: { id: MobileTab; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'trades', label: 'Trades', icon: List },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return (
    <nav className="mobile-bottom-nav">
      <div className="mobile-bottom-nav-inner">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className="mobile-nav-item"
              aria-label={tab.label}
            >
              <div className="relative flex flex-col items-center gap-1">
                {/* Active glow background */}
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-active"
                    className="absolute -inset-x-3 -inset-y-2 rounded-2xl bg-emerald-500/[0.14] border border-emerald-500/25"
                    style={{ boxShadow: '0 0 20px -6px rgba(16,185,129,0.3)' }}
                    transition={{ type: 'spring', damping: 24, stiffness: 300 }}
                  />
                )}

                {/* Icon */}
                <motion.div
                  animate={{ scale: isActive ? 1.15 : 1, y: isActive ? -2 : 0 }}
                  transition={{ type: 'spring', damping: 18, stiffness: 350 }}
                  className="relative z-10"
                >
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.3 : 1.7}
                    className={isActive ? 'text-emerald-300' : 'text-white/38'}
                  />
                </motion.div>

                {/* Label */}
                <span className={`relative z-10 text-[9.5px] font-semibold leading-none transition-colors duration-200 ${isActive ? 'text-emerald-200' : 'text-white/38'}`}>
                  {tab.label}
                </span>

                {/* Active dot */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0 }}
                      transition={{ type: 'spring', damping: 18, stiffness: 320 }}
                      className="absolute -bottom-2 w-1 h-1 rounded-full bg-emerald-400"
                      style={{ boxShadow: '0 0 8px rgba(16,185,129,0.9)' }}
                    />
                  )}
                </AnimatePresence>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
