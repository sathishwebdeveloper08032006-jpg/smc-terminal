import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, Shield } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { useJournal } from '../../context/JournalContext';

export function PasswordScreen() {
  const { decryptWithPassword, isLoading, error } = useJournal();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    await decryptWithPassword(password);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
        className="w-full max-w-md"
      >
        <GlassCard className="p-8">
          <div className="text-center mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2, stiffness: 200, damping: 18 }}
              className="relative w-20 h-20 mx-auto mb-5"
            >
              <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-3xl" />
              <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-emerald-500/15 to-emerald-500/5 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_40px_-8px_rgba(16,185,129,0.55)] glow-pulse">
                <Lock size={32} className="text-emerald-400" />
              </div>
            </motion.div>
            <h2 className="text-xl font-bold text-gray-100 mb-1.5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Enter Password</h2>
            <p className="text-xs text-gray-500 leading-relaxed max-w-[260px] mx-auto">Decrypt your trading journal with your encryption key</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Encryption password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoFocus
                className="input-premium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {error && error !== 'DATA_NOT_FOUND' && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg shadow-[0_0_24px_-10px_rgba(244,63,94,0.6)] px-3 py-2"
              >
                {error}
              </motion.p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full gap-2"
              loading={isLoading}
              disabled={!password}
            >
              <Shield size={16} />
              Decrypt Journal
            </Button>
          </form>
        </GlassCard>
      </motion.div>
    </div>
  );
}
