import { createContext, useCallback, useContext, useEffect, useRef, useState  } from 'react';
import type {ReactNode} from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, Undo2, X } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';

type ToastVariant = 'success' | 'danger' | 'info';

interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number; // ms, default 5000; 0 = persistent
  action?: { label: string; onClick: () => void };
}

interface Toast extends ToastInput {
  id: string;
}

interface ToastContextType {
  showToast: (t: ToastInput) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, number>>(new Map());
  const isMobile = useIsMobile();

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    const t = timers.current.get(id);
    if (t) {
      window.clearTimeout(t);
      timers.current.delete(id);
    }
  }, []);

  const showToast = useCallback((input: ToastInput) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const duration = input.duration ?? 5000;
    setToasts(prev => [...prev.slice(-3), { id, ...input }]);
    if (duration > 0) {
      const handle = window.setTimeout(() => dismissToast(id), duration);
      timers.current.set(id, handle);
    }
    return id;
  }, [dismissToast]);

  useEffect(() => () => {
    timers.current.forEach(h => window.clearTimeout(h));
    timers.current.clear();
  }, []);

  const root = typeof document !== 'undefined' ? document.getElementById('modal-root') || document.body : null;

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      {root && createPortal(
        <div
          className="fixed z-[80] pointer-events-none flex flex-col gap-2"
          style={{
            left: isMobile ? 12 : 'auto',
            right: isMobile ? 12 : 24,
            bottom: isMobile ? 'calc(env(safe-area-inset-bottom, 12px) + 76px)' : 24,
            maxWidth: isMobile ? 'calc(100vw - 24px)' : 380,
            width: isMobile ? 'calc(100vw - 24px)' : '100%',
          }}
        >
          <AnimatePresence initial={false}>
            {toasts.map(t => (
              <ToastItem key={t.id} toast={t} onDismiss={() => dismissToast(t.id)} />
            ))}
          </AnimatePresence>
        </div>,
        root
      )}
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const variant = toast.variant ?? 'info';
  const accent = variant === 'success' ? 'emerald' : variant === 'danger' ? 'rose' : 'cyan';
  const icon = variant === 'success'
    ? <CheckCircle2 size={16} className="text-emerald-300" />
    : variant === 'danger'
      ? <AlertTriangle size={16} className="text-rose-300" />
      : <Info size={16} className="text-cyan-300" />;

  const borderColor = accent === 'emerald'
    ? 'rgba(16,185,129,0.28)'
    : accent === 'rose'
      ? 'rgba(244,63,94,0.28)'
      : 'rgba(34,211,238,0.28)';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ type: 'spring', damping: 26, stiffness: 320 }}
      className="pointer-events-auto relative overflow-hidden rounded-xl bg-[#0d0f1a]/95 backdrop-blur-xl border shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
      style={{ borderColor }}
    >
      <div className="flex items-start gap-3 px-3.5 py-3">
        <div className="mt-0.5 shrink-0">{icon}</div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-semibold text-gray-50 tracking-tight">{toast.title}</div>
          {toast.description && (
            <div className="text-[11.5px] text-gray-400 mt-0.5 leading-snug">{toast.description}</div>
          )}
        </div>
        {toast.action && (
          <button
            onClick={() => { toast.action!.onClick(); onDismiss(); }}
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors
              ${accent === 'emerald' ? 'text-emerald-200 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25'
                : accent === 'rose' ? 'text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25'
                : 'text-cyan-200 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/25'}`}
          >
            <Undo2 size={11} /> {toast.action.label}
          </button>
        )}
        <button
          onClick={onDismiss}
          aria-label="Dismiss"
          className="shrink-0 p-1 rounded-md text-gray-500 hover:text-gray-200 hover:bg-white/[0.06] transition-colors"
        >
          <X size={13} />
        </button>
      </div>
    </motion.div>
  );
}
