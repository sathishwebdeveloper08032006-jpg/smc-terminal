import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useEffect, useRef } from 'react';
import { Download, LogOut, X } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';

interface LockMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onExportLock: () => void;
  onLock: () => void;
  /** Anchor element ref for desktop popover positioning */
  anchorRef?: React.RefObject<HTMLElement>;
}

/**
 * Lightweight inline action panel for the Lock workflow.
 * - Desktop: popover anchored to the lock button (no overlay, no scroll lock)
 * - Mobile: thin bottom action sheet (no full-screen modal)
 */
export function LockMenu({ isOpen, onClose, onExportLock, onLock, anchorRef }: LockMenuProps) {
  const isMobile = useIsMobile();
  const panelRef = useRef<HTMLDivElement>(null);

  // Click outside / Escape to close (no body scroll lock)
  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef?.current?.contains(target)) return;
      onClose();
    };
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose, anchorRef]);

  const root = typeof document !== 'undefined' ? document.getElementById('modal-root') || document.body : null;
  if (!root) return null;

  if (isMobile) {
    return createPortal(
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            initial={{ y: '100%', opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.6 }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            className="fixed inset-x-0 bottom-0 z-[70] bg-[#0d0f1a]/97 backdrop-blur-2xl border-t border-white/[0.08] rounded-t-2xl"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 12px)' }}
          >
            <div className="px-5 pt-3 pb-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="eyebrow text-rose-300/80">Lock Workflow</p>
                  <h3 className="text-[15px] font-semibold text-gray-50 tracking-tight mt-0.5">Lock journal</h3>
                </div>
                <button onClick={onClose} className="icon-btn w-8 h-8" aria-label="Close">
                  <X size={14} />
                </button>
              </div>
              <p className="text-[11.5px] text-gray-400 leading-relaxed mb-4">
                Export your encrypted data first to avoid losing unsaved changes.
              </p>
              <div className="grid gap-2">
                <LockAction
                  icon={<Download size={14} className="text-emerald-300" />}
                  label="Export & Lock"
                  sub="Recommended — downloads the encrypted file then locks"
                  tone="emerald"
                  onClick={() => { onExportLock(); onClose(); }}
                />
                <LockAction
                  icon={<LogOut size={14} className="text-rose-300" />}
                  label="Lock without export"
                  sub="Unsaved changes will be lost"
                  tone="rose"
                  onClick={() => { onLock(); onClose(); }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
      root
    );
  }

  // Desktop: anchored popover (no overlay)
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.18, ease: [0.2, 0.7, 0.2, 1] }}
          className="absolute right-0 top-full mt-2 z-50 w-72 modal-shell overflow-hidden"
        >
          <div className="px-4 pt-3.5 pb-2 border-b border-white/[0.05]">
            <p className="eyebrow text-rose-300/80">Lock Workflow</p>
            <h3 className="text-[13.5px] font-semibold text-gray-50 tracking-tight mt-0.5">Choose an action</h3>
            <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">Export first to preserve unsaved changes.</p>
          </div>
          <div className="p-1.5">
            <LockAction
              icon={<Download size={14} className="text-emerald-300" />}
              label="Export & Lock"
              sub="Download encrypted file, then lock"
              tone="emerald"
              compact
              onClick={() => { onExportLock(); onClose(); }}
            />
            <LockAction
              icon={<LogOut size={14} className="text-rose-300" />}
              label="Lock without export"
              sub="Discard unsaved changes"
              tone="rose"
              compact
              onClick={() => { onLock(); onClose(); }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LockAction({
  icon, label, sub, tone, onClick, compact,
}: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  tone: 'emerald' | 'rose';
  onClick: () => void;
  compact?: boolean;
}) {
  const border = tone === 'emerald' ? 'hover:border-emerald-500/30' : 'hover:border-rose-500/30';
  const bg = tone === 'emerald' ? 'hover:bg-emerald-500/[0.06]' : 'hover:bg-rose-500/[0.06]';
  return (
    <button
      onClick={onClick}
      className={`w-full text-left flex items-start gap-3 rounded-lg border border-transparent transition-colors ${border} ${bg} ${compact ? 'px-3 py-2.5' : 'p-3 surface-soft'}`}
    >
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-semibold text-gray-100">{label}</div>
        <div className="text-[10.5px] text-gray-500 mt-0.5 leading-snug">{sub}</div>
      </div>
    </button>
  );
}
