import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center relative">
      <div className="app-bg" />
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
        className="relative text-center"
      >
        <div className="relative w-20 h-20 mx-auto mb-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border border-emerald-500/15"
            style={{
              borderTopColor: 'rgb(16, 185, 129)',
              boxShadow: '0 0 50px -8px rgba(16,185,129,0.5)',
            }}
          />
          {/* Outer pulse ring */}
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.15, 0, 0.15] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-3 rounded-full border border-emerald-500/20"
          />
          <div className="absolute inset-2 rounded-full bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-center glow-pulse">
            <Shield size={22} className="text-emerald-300" strokeWidth={2.2} />
          </div>
        </div>
        <div className="eyebrow mb-1">Secure Channel</div>
        <div className="text-sm text-gray-300/80 tracking-tight">
          Decrypting journal<span className="inline-block animate-pulse">...</span>
        </div>
        {/* Progress shimmer bar */}
        <div className="mt-5 mx-auto w-32 h-0.5 rounded-full overflow-hidden bg-white/[0.04]">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent"
          />
        </div>
      </motion.div>
    </div>
  );
}
