import { Zap } from 'lucide-react';
import { useMotionSettings } from './MotionContext';
import { GlassCard } from '../components/ui/GlassCard';
import './style.css';

const MODES = [
  { id: 'full' as const, label: 'Full Motion', desc: 'Premium cinematic animations', dot: 'bg-emerald-400', active: 'border-emerald-500/30 bg-emerald-500/10' },
  { id: 'reduced' as const, label: 'Reduced Motion', desc: 'Lighter animations, smoother rendering', dot: 'bg-cyan-400', active: 'border-cyan-500/30 bg-cyan-500/10' },
  { id: 'off' as const, label: 'Motion Disabled', desc: 'Maximum performance mode', dot: 'bg-rose-400', active: 'border-rose-500/30 bg-rose-500/10' },
] as const;

export function MotionSettingsCard() {
  const { motionMode, setMotionMode } = useMotionSettings();

  return (
    <GlassCard className="p-6">
      <h3 className="text-sm font-semibold text-gray-100 mb-4 flex items-center gap-2">
        <span className="icon-tile" style={{ width: 28, height: 28, borderRadius: 8 }}>
          <Zap size={14} />
        </span>
        Motion & Performance
      </h3>
      <p className="text-xs text-gray-400 mb-4">
        Control animations and rendering performance.
      </p>
      <div className="space-y-2">
        {MODES.map(mode => (
          <button
            key={mode.id}
            onClick={() => setMotionMode(mode.id)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-colors ${
              motionMode === mode.id ? mode.active : 'border-white/[0.06] bg-white/[0.02]'
            }`}
          >
            <div className="text-left">
              <p className="text-sm font-medium text-gray-100">{mode.label}</p>
              <p className="text-xs text-gray-500">{mode.desc}</p>
            </div>
            {motionMode === mode.id && (
              <div className={`w-2 h-2 rounded-full ${mode.dot}`} style={{ boxShadow: '0 0 8px currentColor' }} />
            )}
          </button>
        ))}
      </div>
    </GlassCard>
  );
}
