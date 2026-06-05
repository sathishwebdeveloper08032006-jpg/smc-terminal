import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar, BarChart2, Compass, Target, DollarSign, TrendingUp, TrendingDown, Minus,
  CreditCard as Edit3, Trash2, CheckCircle, XCircle, Lightbulb, Image as ImageIcon, ArrowLeft
} from 'lucide-react';
import { Button } from '../ui/Button';
import { ImageLightbox } from '../ui/Lightbox';
import { PairLogo } from '../ui/PairLogo';
import { useJournal } from '../../context/JournalContext';
import { formatCurrency, formatR } from '../../utils/format';
import { EMOTION_EMOJIS } from '../../types/journal';
import type { Trade, Outcome, Emotion } from '../../types/journal';

interface TradeDetailProps {
  trade: Trade;
  onClose: () => void;
  onEdit: (trade: Trade) => void;
  onDelete: (trade: Trade) => void;
}

export function TradeDetailPage({ trade, onClose, onEdit, onDelete }: TradeDetailProps) {
  const { screenshotBaseUrl } = useJournal();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const outcomeConfig: Record<Outcome, { icon: React.ReactNode; color: string; bg: string }> = {
    Win: { icon: <TrendingUp size={18} />, color: 'text-emerald-300', bg: 'surface-soft-emerald' },
    Loss: { icon: <TrendingDown size={18} />, color: 'text-rose-300', bg: 'surface-soft-rose' },
    BE: { icon: <Minus size={18} />, color: 'text-gray-300', bg: 'surface-soft' },
  };

  const oc = outcomeConfig[trade.outcome];

  const lightboxImages = trade.screenshots.map(name => ({
    src: `${screenshotBaseUrl}${name}`,
    name,
  }));

  const handleDelete = () => {
    onDelete(trade);
    onClose();
  };

  return (
    <motion.div
      key={`detail-${trade.id}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
      className="space-y-5"
    >
      {/* Workspace header */}
      <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onClose} className="icon-btn shrink-0" aria-label="Back">
            <ArrowLeft size={15} />
          </button>
          <div className="min-w-0">
            <p className="eyebrow text-emerald-300/70">Trade Detail</p>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight truncate" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
              {trade.pair}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" className="gap-1.5" onClick={() => onEdit(trade)}>
            <Edit3 size={13} /> Edit
          </Button>
          <Button variant="danger" size="sm" className="gap-1.5" onClick={handleDelete}>
            <Trash2 size={13} /> Delete
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Outcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
          className={`flex items-center gap-3 p-4 rounded-xl ${oc.bg} relative overflow-hidden`}
        >
          <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full blur-2xl pointer-events-none" style={{ background: trade.outcome === 'Win' ? 'rgba(16,185,129,0.06)' : trade.outcome === 'Loss' ? 'rgba(244,63,94,0.06)' : 'rgba(255,255,255,0.02)' }} />
          <PairLogo pair={trade.pair} size="lg" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-gray-100" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{trade.pair}</span>
              <span className={`flex items-center gap-1 ${oc.color}`}>{oc.icon}<span className="font-bold">{trade.outcome}</span></span>
            </div>
            <div className="text-xs text-gray-500 font-mono mt-0.5">
              {formatR(trade.rMultiple)} = {formatCurrency(trade.pnl)}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className={`text-2xl font-bold font-mono ${oc.color}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formatCurrency(trade.pnl)}
            </div>
            <div className="text-xs text-gray-500">PnL</div>
          </div>
        </motion.div>

        {/* Trade Information */}
        <div>
          <h3 className="form-section-heading">
            <Target size={14} /> Trade Information
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <InfoItem icon={<Calendar size={14} />} label="Date" value={trade.date} />
            <InfoItem icon={<BarChart2 size={14} />} label="Instrument" value={trade.pair} />
            <InfoItem icon={<Compass size={14} />} label="Timeframe" value={trade.timeframe} />
            <InfoItem icon={<Target size={14} />} label="Session" value={trade.session} />
            <InfoItem icon={<Compass size={14} />} label="Direction" value={trade.direction} />
            <InfoItem icon={<DollarSign size={14} />} label="Risk" value={`$${trade.riskAmount}`} />
          </div>
        </div>

        {/* Trade Reason */}
        {trade.reason && (
          <div>
            <h3 className="form-section-heading">Trade Reason</h3>
            <div className="surface-soft p-4">
              <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{trade.reason}</p>
            </div>
          </div>
        )}

        {/* Result */}
        <div>
          <h3 className="form-section-heading">Result</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="stat-tile-premium p-3 text-center">
              <div className="eyebrow !text-[10px] mb-1">Outcome</div>
              <div className={`text-sm font-bold ${oc.color}`}>{trade.outcome}</div>
            </div>
            <div className="stat-tile-premium p-3 text-center">
              <div className="eyebrow !text-[10px] mb-1">R-Multiple</div>
              <div className={`text-sm font-bold font-mono ${oc.color}`}>{formatR(trade.rMultiple)}</div>
            </div>
            <div className="stat-tile-premium p-3 text-center">
              <div className="eyebrow !text-[10px] mb-1">PnL</div>
              <div className={`text-sm font-bold font-mono ${oc.color}`}>{formatCurrency(trade.pnl)}</div>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <h3 className="form-section-heading">Notes</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3 surface-soft p-3">
              <span className="text-lg mt-0.5 shrink-0">{EMOTION_EMOJIS[trade.emotion as Emotion] || '\u{1F610}'}</span>
              <div>
                <div className="eyebrow !text-[10px]">Emotion</div>
                <div className="text-sm text-gray-200">{trade.emotion}</div>
              </div>
            </div>
            {trade.whatWentRight && (
              <div className="flex items-start gap-3 surface-soft-emerald p-3 rounded-xl">
                <CheckCircle size={14} className="text-emerald-300 mt-0.5 shrink-0" />
                <div>
                  <div className="eyebrow !text-[10px] text-emerald-300/80">What went right</div>
                  <div className="text-sm text-gray-200 whitespace-pre-wrap">{trade.whatWentRight}</div>
                </div>
              </div>
            )}
            {trade.whatWentWrong && (
              <div className="flex items-start gap-3 surface-soft-rose p-3 rounded-xl">
                <XCircle size={14} className="text-rose-300 mt-0.5 shrink-0" />
                <div>
                  <div className="eyebrow !text-[10px] text-rose-300/80">What went wrong</div>
                  <div className="text-sm text-gray-200 whitespace-pre-wrap">{trade.whatWentWrong}</div>
                </div>
              </div>
            )}
            {trade.lesson && (
              <div className="flex items-start gap-3 surface-soft-cyan p-3 rounded-xl">
                <Lightbulb size={14} className="text-cyan-300 mt-0.5 shrink-0" />
                <div>
                  <div className="eyebrow !text-[10px] text-cyan-300/80">Lesson</div>
                  <div className="text-sm text-gray-200 whitespace-pre-wrap">{trade.lesson}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Screenshots */}
        {trade.screenshots.length > 0 && (
          <div>
            <h3 className="form-section-heading">
              <ImageIcon size={14} /> Screenshots ({trade.screenshots.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {trade.screenshots.map((name, i) => (
                <button
                  key={`${name}-${i}`}
                  onClick={() => setLightboxIndex(i)}
                  className="screenshot-thumb group"
                >
                  <div className="w-full h-28 flex items-center justify-center relative">
                    <span className="absolute top-1.5 left-1.5 text-[9px] font-mono text-gray-300 bg-black/60 backdrop-blur px-1.5 py-0.5 rounded">#{i + 1}</span>
                    <img
                      src={`${screenshotBaseUrl}${name}`}
                      alt={name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={e => {
                        const el = e.target as HTMLImageElement;
                        el.style.display = 'none';
                        const sibling = el.nextElementSibling as HTMLElement;
                        if (sibling) sibling.classList.remove('hidden');
                      }}
                    />
                    <div className="hidden absolute inset-0 flex items-center justify-center">
                      <ImageIcon size={24} className="text-gray-600" />
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-xs text-emerald-200 font-semibold tracking-wider uppercase">View</span>
                  </div>
                  <div className="px-2 py-1 text-[10px] text-gray-400 truncate border-t border-white/[0.06]">{name}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {lightboxImages.length > 0 && lightboxIndex !== null && (
        <ImageLightbox
          images={lightboxImages}
          initialIndex={lightboxIndex}
          isOpen={true}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </motion.div>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="stat-tile-premium p-3">
      <div className="flex items-center gap-1.5 eyebrow !text-[10px] mb-1">
        {icon} {label}
      </div>
      <div className="text-sm text-gray-100 font-medium">{value}</div>
    </div>
  );
}
