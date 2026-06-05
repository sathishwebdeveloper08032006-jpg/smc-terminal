import { motion, AnimatePresence } from "framer-motion";

import { AlertTriangle } from "lucide-react";

import { useEffect, useState } from "react";

import { createPortal } from "react-dom";

import { Button } from "./Button";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  subtext?: string;
  confirmLabel: string;
  confirmVariant?: "primary" | "danger";
  secondaryLabel?: string;
  onSecondary?: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  subtext,
  confirmLabel,
  confirmVariant = "danger",
  secondaryLabel,
  onSecondary,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => { setMounted(false); };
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

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-lg"
            onClick={onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="relative w-full max-w-md modal-shell p-6"
          >
            <div className="modal-glow" />
            <div className="relative flex items-start gap-4">
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', damping: 18, stiffness: 260, delay: 0.1 }}
                className="icon-tile icon-tile-amber shrink-0"
              >
                <AlertTriangle size={18} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15, ease: [0.2, 0.7, 0.2, 1] }}
                className="flex-1 min-w-0"
              >
                <h3 className="text-[15px] font-semibold text-gray-50 tracking-tight mb-1">{title}</h3>
                <p className="text-[13px] text-gray-300/90 leading-relaxed">{message}</p>
                {subtext && <p className="text-[11px] text-gray-500 mt-1.5">{subtext}</p>}
              </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
              className="relative flex flex-col sm:flex-row gap-2 mt-6"
            >
              {secondaryLabel && onSecondary && (
                <Button
                  variant="primary"
                  size="md"
                  className="w-full sm:flex-1"
                  onClick={onSecondary}
                >
                  {secondaryLabel}
                </Button>
              )}

              <Button
                variant={confirmVariant}
                size="md"
                className="w-full sm:flex-1"
                onClick={onConfirm}
              >
                {confirmLabel}
              </Button>

              <Button
                variant="secondary"
                size="md"
                className="w-full sm:w-auto shrink-0"
                onClick={onCancel}
              >
                Cancel
              </Button>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,

    modalRoot,
  );
}
