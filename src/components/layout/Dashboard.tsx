import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, List, Settings, DollarSign, Link, CalendarDays, LayoutDashboard } from 'lucide-react';
import { TradeList } from '../journal/TradeList';
import { TradeCalendar } from '../journal/TradeCalendar';
import { DashboardHome } from '../journal/DashboardHome';
import { StatsDashboard } from '../stats/StatsDashboard';
import { GlassCard } from '../ui/GlassCard';
import { useJournal } from '../../context/JournalContext';
import { useIsMobile } from '../../hooks/useIsMobile';
import type { MobileTab } from './BottomNav';
import { MotionSettingsCard } from '../../animation/MotionSettingsCard';

type DesktopTab = 'home' | 'trades' | 'stats' | 'calendar' | 'settings';

interface DashboardProps {
  activeTab?: MobileTab;
  onTabChange?: (tab: MobileTab) => void;
}

export function Dashboard({ activeTab, onTabChange }: DashboardProps) {
  const [desktopTab, setDesktopTab] = useState<DesktopTab>('home');
  const isMobile = useIsMobile();

  const navigateToTrades = () => {
    if (isMobile && onTabChange) onTabChange('trades');
    else setDesktopTab('trades');
  };
  const navigateToAnalytics = () => {
    if (isMobile && onTabChange) onTabChange('analytics');
    else setDesktopTab('stats');
  };
  const navigateToCalendar = () => {
    if (isMobile && onTabChange) onTabChange('calendar');
    else setDesktopTab('calendar');
  };

  if (isMobile && activeTab !== undefined) {
    return (
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
        className="mobile-page"
      >
        {activeTab === 'dashboard' && <DashboardHome onNavigateToTrades={navigateToTrades} onNavigateToAnalytics={navigateToAnalytics} onNavigateToCalendar={navigateToCalendar} />}
        {activeTab === 'trades' && <TradeList />}
        {activeTab === 'analytics' && <StatsDashboard />}
        {activeTab === 'calendar' && <TradeCalendar />}
        {activeTab === 'settings' && <SettingsPanel />}
      </motion.div>
    );
  }

  const tabs: { id: DesktopTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <LayoutDashboard size={14} strokeWidth={2.2} /> },
    { id: 'trades', label: 'Trades', icon: <List size={14} strokeWidth={2.2} /> },
    { id: 'stats', label: 'Analytics', icon: <BarChart3 size={14} strokeWidth={2.2} /> },
    { id: 'calendar', label: 'Calendar', icon: <CalendarDays size={14} strokeWidth={2.2} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={14} strokeWidth={2.2} /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="inline-flex items-center gap-1 mb-8 glass-panel p-1.5 relative">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setDesktopTab(tab.id)}
            className={`seg-item ${desktopTab === tab.id ? 'seg-item-active' : ''}`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <motion.div
        key={desktopTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {desktopTab === 'home' && <DashboardHome onNavigateToTrades={navigateToTrades} onNavigateToAnalytics={navigateToAnalytics} onNavigateToCalendar={navigateToCalendar} />}
        {desktopTab === 'trades' && <TradeList />}
        {desktopTab === 'stats' && <StatsDashboard />}
        {desktopTab === 'calendar' && <TradeCalendar />}
        {desktopTab === 'settings' && <SettingsPanel />}
      </motion.div>
    </div>
  );
}

function SettingsPanel() {
  const { journalData, updateMonthlyRisk, getRiskForMonth, selectedYear, activeRiskMonth, activeRisk } = useJournal();
  const isMobile = useIsMobile();

  if (!journalData) return null;

  const months = Array.from({ length: 12 }, (_, i) => {
    const mm = String(i + 1).padStart(2, '0');
    return `${selectedYear}-${mm}`;
  });

  const monthLabel = (key: string) => {
    const d = new Date(`${key}-01T00:00:00`);
    return d.toLocaleString('en-US', { month: 'long' });
  };

  return (
    <div className={`space-y-6 ${isMobile ? 'px-4 pb-6' : 'max-w-2xl'}`}>
      <GlassCard className="p-6">
        <h3 className="text-sm font-semibold text-gray-100 mb-2 flex items-center gap-2">
          <span className="icon-tile" style={{ width: 28, height: 28, borderRadius: 8 }}>
            <DollarSign size={14} />
          </span>
          Monthly Fixed Trade Risk
        </h3>
        <p className="text-xs text-gray-400 mb-4">
          Configure the fixed risk amount per month for {selectedYear}. Analytics use the risk
          tied to the currently filtered month. Changing a month's risk updates that month's trades.
        </p>

        <div className="surface-soft p-3 mb-4 flex items-center justify-between">
          <div>
            <div className="eyebrow !text-[9px]">Active Filter Risk</div>
            <div className="text-xs text-gray-300 mt-0.5">
              {activeRiskMonth || '—'} · <span className="text-emerald-300 font-mono">${activeRisk}</span> / trade
            </div>
          </div>
          <div className="text-[10px] text-gray-500">Auto-switches with filter</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {months.map(m => (
            <MonthRiskRow
              key={m}
              month={m}
              label={monthLabel(m)}
              defaultRisk={journalData.defaultRisk}
              currentRisk={getRiskForMonth(m)}
              isActive={m === activeRiskMonth}
              hasOverride={Object.prototype.hasOwnProperty.call(journalData.monthlyRisk, m)}
              onSave={risk => updateMonthlyRisk(m, risk)}
            />
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-sm font-semibold text-gray-100 mb-4 flex items-center gap-2">
          <span className="icon-tile icon-tile-blue" style={{ width: 28, height: 28, borderRadius: 8 }}>
            <Link size={14} />
          </span>
          Screenshot Storage
        </h3>
        <p className="text-xs text-gray-400">
          Screenshots are auto-loaded from the active yearly vault folder.
        </p>
        <div className="mt-3 surface-soft p-3">
          <p className="text-xs text-gray-500">
            Path: <span className="text-cyan-300 font-mono">/trading-journal-{selectedYear}/screenshots/</span>
          </p>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="text-sm font-semibold text-gray-100 mb-3">Vault Info</h3>
        <div className="grid grid-cols-2 gap-2">
          <InfoCell label="Year" value={journalData.year} />
          <InfoCell label="Total Trades" value={String(journalData.trades.length)} />
          <InfoCell label="Default Risk" value={`$${journalData.defaultRisk}`} />
          <InfoCell label="Vault" value={`trading-journal-${journalData.year}`} />
        </div>
      </GlassCard>

      <MotionSettingsCard />
    </div>
  );
}

function MonthRiskRow({
  month,
  label,
  currentRisk,
  defaultRisk,
  isActive,
  hasOverride,
  onSave,
}: {
  month: string;
  label: string;
  currentRisk: number;
  defaultRisk: number;
  isActive: boolean;
  hasOverride: boolean;
  onSave: (risk: number) => void;
}) {
  const [value, setValue] = useState<string>(String(currentRisk));

  // Keep input in sync when the underlying value changes (e.g., default risk or external update).
  const lastSeenRef = React.useRef(currentRisk);
  if (lastSeenRef.current !== currentRisk) {
    lastSeenRef.current = currentRisk;
  }

  const commit = () => {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) {
      setValue(String(currentRisk));
      return;
    }
    if (n !== currentRisk) onSave(n);
  };

  return (
    <div
      className={`surface-soft p-2.5 flex items-center gap-2 ${isActive ? 'ring-1 ring-emerald-400/40' : ''}`}
      data-month={month}
    >
      <div className="flex-1 min-w-0">
        <div className="text-xs text-gray-200 font-medium truncate">{label}</div>
        <div className="text-[10px] text-gray-500">
          {hasOverride ? 'Custom' : `Default $${defaultRisk}`}
          {isActive && <span className="text-emerald-300 ml-1">· Active</span>}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] text-gray-500">$</span>
        <input
          type="number"
          min={1}
          value={value}
          onChange={e => setValue(e.target.value)}
          onBlur={commit}
          onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
          className="input-premium !py-1 !px-2 !text-xs w-20"
        />
      </div>
    </div>
  );
}


function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-tile-premium p-2.5">
      <div className="eyebrow !text-[9px]">{label}</div>
      <div className="text-xs text-gray-100 font-medium capitalize mt-0.5 truncate">{value}</div>
    </div>
  );
}
