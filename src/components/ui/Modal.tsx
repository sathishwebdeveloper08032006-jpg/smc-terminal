import { motion, AnimatePresence, useDragControls } from "framer-motion";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useIsMobile } from "../../hooks/useIsMobile";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizeClasses = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}: ModalProps) {
  const [mounted, setMounted] = useState(false);
  const isMobile = useIsMobile();
  const dragControls = useDragControls();

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const modalRoot = document.getElementById("modal-root");
  if (!mounted || !modalRoot) return null;

  if (isMobile) {
    return createPortal(
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-lg"
            />
            <motion.div
              drag="y"
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0 }}
              dragElastic={{ top: 0, bottom: 0.3 }}
              onDragEnd={(_: unknown, info: { offset: { y: number }; velocity: { y: number } }) => {
                if (info.offset.y > 120 || info.velocity.y > 500) onClose();
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 350 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-[#0d0f1a]/98 backdrop-blur-2xl border-t border-white/[0.08] rounded-t-2xl overflow-hidden"
              style={{ maxHeight: '92vh', paddingBottom: 'env(safe-area-inset-bottom, 12px)' }}
            >
              {/* Drag handle */}
              <div
                className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing"
                onPointerDown={e => dragControls.start(e)}
              >
                <div className="w-10 h-1 bg-white/20 rounded-full" />
              </div>

              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1, ease: [0.2, 0.7, 0.2, 1] }}
                className="flex items-center justify-between px-5 py-3 border-b border-white/[0.06]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="status-dot" />
                  <h2 className="text-[15px] font-semibold text-gray-50 tracking-tight">{title}</h2>
                </div>
                <button onClick={onClose} className="icon-btn w-8 h-8" aria-label="Close">
                  <X size={15} />
                </button>
              </motion.div>

              {/* Scrollable content */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.15 }}
                className="overflow-y-auto px-5 py-4 custom-scrollbar"
                style={{ maxHeight: 'calc(92vh - 80px)' }}
              >
                {children}
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>,
      modalRoot
    );
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-lg"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 28 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className={`relative w-full ${sizeClasses[size]} modal-shell`}
          >
            <div className="modal-glow" />
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1, ease: [0.2, 0.7, 0.2, 1] }}
              className="relative flex items-center justify-between px-6 py-4 border-b border-white/[0.06]"
            >
              <div className="flex items-center gap-3">
                <span className="status-dot" />
                <h2 className="text-[15px] font-semibold text-gray-50 tracking-tight">{title}</h2>
              </div>
              <button onClick={onClose} className="icon-btn" aria-label="Close">
                <X size={16} />
              </button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.15 }}
              className="relative px-6 py-5 max-h-[80vh] overflow-y-auto custom-scrollbar"
            >
              {children}
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    modalRoot,
  );
}
