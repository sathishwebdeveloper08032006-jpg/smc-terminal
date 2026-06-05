import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  accent?: 'win' | 'loss' | 'be' | null;
  noAnimate?: boolean;
}

export function GlassCard({ children, className = '', hover = false, onClick, accent = null, noAnimate = false }: GlassCardProps) {
  const accentClass = accent === 'win' ? 'accent-win' : accent === 'loss' ? 'accent-loss' : accent === 'be' ? 'accent-be' : '';

  return (
    <motion.div
      {...(noAnimate ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, ease: [0.2, 0.7, 0.2, 1] } })}
      onClick={onClick}
      className={`glass-panel ${hover ? 'glass-panel-hover cursor-pointer' : ''} ${accentClass} ${className}`}
    >
      {children}
    </motion.div>
  );
}
