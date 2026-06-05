import { useState, useEffect, useCallback } from "react";

import { motion, AnimatePresence } from "framer-motion";

import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";

import { createPortal } from "react-dom";

interface LightboxProps {
  images: { src: string; name: string }[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
}

export function ImageLightbox({ images, initialIndex, isOpen, onClose }: LightboxProps) {
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);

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

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setZoom(1);
  }, [initialIndex]);

  const goNext = useCallback(() => {
    setZoom(1);
    setCurrentIndex(i => (i + 1) % images.length);
  }, [images.length]);

  const goPrev = useCallback(() => {
    setZoom(1);
    setCurrentIndex(i => (i - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === '+' || e.key === '=') setZoom(z => Math.min(z + 0.5, 4));
      if (e.key === '-') setZoom(z => Math.max(z - 0.5, 1));
      if (e.key === '0') setZoom(1);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose, goNext, goPrev]);

  if (!mounted || !isOpen || images.length === 0) {
    return null;
  }

  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot) return null;

  const current = images[currentIndex];

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/95 backdrop-blur-xl"
            onClick={onClose}
          />

          {/* Controls */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            className="absolute top-4 right-4 z-10 flex items-center gap-1.5"
          >
            <LightboxControl onClick={() => setZoom(z => z > 1 ? Math.max(z - 0.5, 1) : 1)}>
              <ZoomOut size={16} />
            </LightboxControl>
            <LightboxControl onClick={() => setZoom(z => Math.min(z + 0.5, 4))}>
              <ZoomIn size={16} />
            </LightboxControl>
            <LightboxControl onClick={onClose}>
              <X size={16} />
            </LightboxControl>
          </motion.div>

          {/* Image counter */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="absolute top-4 left-4 z-10"
          >
            <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/[0.08] text-[11px] text-white/70 font-mono font-semibold">
              {currentIndex + 1} / {images.length}
            </span>
          </motion.div>

          {/* Navigation arrows */}
          {images.length > 1 && (
            <>
              <motion.button
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                onClick={goPrev}
                className="lightbox-nav-btn absolute left-4 top-1/2 -translate-y-1/2 z-10"
              >
                <ChevronLeft size={22} />
              </motion.button>
              <motion.button
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                onClick={goNext}
                className="lightbox-nav-btn absolute right-4 top-1/2 -translate-y-1/2 z-10"
              >
                <ChevronRight size={22} />
              </motion.button>
            </>
          )}

          {/* Image */}
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative z-10 max-w-[90vw] max-h-[85vh] flex items-center justify-center"
          >
            <img
              src={current.src}
              alt={current.name}
              style={{ transform: `scale(${zoom})`, transition: 'transform 0.3s cubic-bezier(.2,.7,.2,1)' }}
              className="max-w-full max-h-[85vh] object-contain rounded-xl select-none shadow-[0_0_80px_-20px_rgba(0,0,0,0.8)]"
              draggable={false}
            />
          </motion.div>

          {/* Filename */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.3 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10"
          >
            <span className="px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/[0.06] text-[11px] text-white/50 font-mono truncate max-w-[60vw] block">
              {current.name}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    modalRoot,
  );
}

function LightboxControl({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      className="lightbox-ctrl-btn"
    >
      {children}
    </motion.button>
  );
}
