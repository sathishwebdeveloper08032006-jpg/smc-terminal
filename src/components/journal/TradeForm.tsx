import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, CreditCard as Edit3, X, ImagePlus, AlertCircle, GripVertical, ChevronUp, ChevronDown, ArrowLeft, Lock } from 'lucide-react';
import { Select, Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { PairLogo } from '../ui/PairLogo';
import { useToast } from '../ui/Toast';
import { useJournal } from '../../context/JournalContext';
import type { Trade, Session, Direction, Outcome, Emotion } from '../../types/journal';
import { SESSIONS, DIRECTIONS, OUTCOMES, EMOTIONS, TIMEFRAMES, COMMON_PAIRS , EMOTION_EMOJIS} from '../../types/journal';

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface ScreenshotEntry {
  name: string;
  file?: File;
  preview: string;
  isExisting?: boolean;
}

interface TradeFormProps {
  trade?: Trade | null;
  onClose: () => void;
}

export function TradeFormPage({ trade, onClose }: TradeFormProps) {
  const { addTrade, updateTrade, journalData, selectedYear, screenshotBaseUrl, getRiskForMonth } = useJournal();
  const { showToast } = useToast();
  const isEditing = !!trade;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const minDate = `${selectedYear}-01-01`;
  const maxDate = `${selectedYear}-12-31`;

  const now = new Date();
  const today =
  `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  const defaultDate = isEditing && trade?.date ? trade.date : (today >= minDate && today <= maxDate ? today : minDate);

  const [date, setDate] = useState(defaultDate);
  const [pair, setPair] = useState(trade?.pair || '');
  const [timeframe, setTimeframe] = useState(trade?.timeframe || TIMEFRAMES[0]);
  const [session, setSession] = useState<Session>(trade?.session || 'London');
  const [direction, setDirection] = useState<Direction>(trade?.direction || 'Buy');
  const [riskAmount, setRiskAmount] = useState(trade?.riskAmount || getRiskForMonth(defaultDate.slice(0, 7)));
  const [reason, setReason] = useState(trade?.reason || '');
  const [screenshots, setScreenshots] = useState<ScreenshotEntry[]>(() => {
    if (isEditing && trade?.screenshots?.length) {
      return trade.screenshots.map(name => ({
        name,
        preview: `${screenshotBaseUrl}${name}`,
        isExisting: true,
      }));
    }
    return [];
  });
  const [rMultipleInput, setRMultipleInput] = useState(() => {
    if (!trade) return '1';
    return String(Math.abs(trade.rMultiple));
  });
  const [pnlInput, setPnlInput] = useState(() => {
    if (!trade) return '';
    return String(Math.abs(trade.pnl));
  });
  const [outcome, setOutcome] = useState<Outcome | null>(trade?.outcome || 'Win');
  const [emotion, setEmotion] = useState<Emotion>(trade?.emotion || 'Calm');
  const [whatWentRight, setWhatWentRight] = useState(trade?.whatWentRight || '');
  const [whatWentWrong, setWhatWentWrong] = useState(trade?.whatWentWrong || '');
  const [lesson, setLesson] = useState(trade?.lesson || '');
  const [isDragging, setIsDragging] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isEditing && journalData) setRiskAmount(getRiskForMonth(date.slice(0, 7)));
  }, [journalData, isEditing, date, getRiskForMonth]);

  const signedRMultiple = (() => {
    if (direction === 'Wait') return 0;
    if (outcome === 'BE') return 0;
    const absR = Math.abs(Number(rMultipleInput) || 0);
    if (outcome === 'Loss') return -absR;
    return absR;
  })();

  const calculatedPnl = signedRMultiple * riskAmount;

  const handleRMultipleChange = (val: string) => {
    if (/^\d*\.?\d*$/.test(val)) {
      setRMultipleInput(val);
      const absR = Number(val) || 0;
      const signedR = outcome === 'Loss' ? -absR : absR;
      const pnl = signedR * riskAmount;
      setPnlInput(String(Math.abs(pnl)));
    }
  };

  const handlePnlChange = (val: string) => {
    if (/^\d*\.?\d*$/.test(val)) {
      setPnlInput(val);
      if (riskAmount > 0) {
        const absPnl = Number(val) || 0;
        const r = absPnl / riskAmount;
        setRMultipleInput(String(r % 1 === 0 ? r : r.toFixed(2)).replace(/\.0+$/, '').replace(/(\.\d)0+$/, '$1'));
      }
    }
  };

  const handleOutcomeChange = (val: Outcome | null) => {
    setOutcome(val);
    if (val === 'BE') {
      setRMultipleInput('0');
      setPnlInput('0');
    }
  };

  const handleDirectionChange = (val: Direction) => {
    setDirection(val);
    if (val === 'Wait') {
      setOutcome(null);
      setRMultipleInput('0');
      setPnlInput('0');
    } else if (outcome === null) {
      setOutcome('Win');
      setRMultipleInput('1');
      setPnlInput(String(riskAmount));
    }
  };

  const processFiles = useCallback((files: FileList | File[]) => {
    const arr = Array.from(files);
    const valid = arr.filter(f => ACCEPTED_IMAGE_TYPES.includes(f.type));
    const newEntries: ScreenshotEntry[] = valid.map(f => ({
      name: f.name,
      file: f,
      preview: URL.createObjectURL(f),
      isExisting: false,
    }));
    setScreenshots(prev => [...prev, ...newEntries]);
  }, []);

  const removeScreenshot = (index: number) => {
    setScreenshots(prev => {
      const item = prev[index];
      if (item && !item.isExisting) URL.revokeObjectURL(item.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const moveScreenshot = (index: number, direction: 'up' | 'down') => {
    setScreenshots(prev => {
      const next = [...prev];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= next.length) return prev;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
  };

  // Drag and drop reorder
  const handleScreenshotDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', String(index));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleScreenshotDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleScreenshotDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'));
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) {
      setDragOverIndex(null);
      return;
    }
    setScreenshots(prev => {
      const next = [...prev];
      const [moved] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragOverIndex(null);
  };

  const handleDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); }, []);
  const handleDragLeave = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); }, []);
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDragging(false);
    if (e.dataTransfer.files) processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!pair.trim()) errors.pair = 'Instrument is required.';
    if (date < minDate || date > maxDate) errors.date = `Date must be within ${minDate} to ${maxDate}.`;
    if (direction !== 'Wait' && outcome !== 'BE' && (!rMultipleInput || Number(rMultipleInput) < 0)) errors.rMultiple = 'Enter a valid R-Multiple value.';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const screenshotNames = screenshots.map(s => s.name);
    const tradeData = {
      date, pair: pair.trim(), timeframe, session, direction, riskAmount, reason,
      screenshots: screenshotNames, outcome: outcome || 'BE', rMultiple: signedRMultiple,
      emotion, whatWentRight, whatWentWrong, lesson,
    };
    if (isEditing && trade) updateTrade(trade.id, tradeData);
    else addTrade(tradeData);
    screenshots.forEach(s => { if (!s.isExisting) URL.revokeObjectURL(s.preview); });
    showToast({
      title: isEditing ? 'Trade updated' : 'Trade added',
      variant: 'success',
      duration: 3000,
    });
    onClose();
  };

  const isResultDisabled = direction === 'Wait';
  const isRMultipleDisabled = outcome === 'BE' || isResultDisabled;
  const isPnlDisabled = outcome === 'BE' || isResultDisabled;

  const emotionOptions = EMOTIONS.map(e => ({ value: e, label: `${EMOTION_EMOJIS[e]} ${e}` }));

  return (
    <motion.div
      key={isEditing ? `edit-${trade?.id}` : 'add'}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
      className="space-y-5"
    >
      {/* Workspace header */}
      <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onClose}
            className="icon-btn shrink-0"
            aria-label="Back"
          >
            <ArrowLeft size={15} />
          </button>
          <div className="min-w-0">
            <p className="eyebrow text-emerald-300/70">{isEditing ? 'Edit Trade' : 'New Trade'}</p>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight truncate" style={{ fontFamily: 'Space Grotesk, Inter, sans-serif' }}>
              {isEditing && pair ? pair : 'Trade Workspace'}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="sm" className="gap-1.5" onClick={handleSubmit}>
            {isEditing ? <Edit3 size={13} /> : <Plus size={13} />}
            {isEditing ? 'Update' : 'Save'}
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Trade Info */}
        <div>
          <h3 className="form-section-heading">Trade Info</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="label-eyebrow">Date</label>
              <input
                type="date"
                value={date}
                min={minDate}
                max={maxDate}
                onChange={e => setDate(e.target.value)}
                className="input-premium"
              />
              <p className="text-[9px] text-gray-600">Vault: trading-journal-{selectedYear}</p>
              {validationErrors.date && <ValidationError message={validationErrors.date} />}
            </div>
            <div className="flex flex-col gap-1">
              <label className="label-eyebrow">Instrument</label>
              <div className="relative">
                <div className="flex items-center gap-2">
                  {pair && <PairLogo pair={pair} size="sm" />}

                  <input
                    value={pair}
                    onChange={(e) => {
                      setPair(e.target.value);
                    }}
                    onFocus={() => {
                      const dropdown = document.getElementById("pair-dropdown");

                      if (dropdown) {
                        dropdown.style.display = "block";
                      }
                    }}
                    onBlur={() => {
                      setTimeout(() => {
                        const dropdown = document.getElementById("pair-dropdown");

                        if (dropdown) {
                          dropdown.style.display = "none";
                        }
                      }, 150);
                    }}
                    placeholder="EUR/USD, BTC/USDT..."
                    className="
                      flex-1
                      input-premium
                    "
                  />
                </div>

                {/* DROPDOWN */}

                <div
                id="pair-dropdown"
                className="
                  hidden

                  absolute
                  top-full
                  left-0
                  right-0

                  z-50

                  mt-2

                  overflow-hidden

                  rounded-[22px]

                  border
                  border-emerald-500/10

                  bg-[#060816]/96

                  shadow-[0_10px_40px_rgba(0,0,0,0.45)]

                  backdrop-blur-2xl

                  before:absolute
                  before:inset-0
                  before:bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.08),transparent_65%)]

                  before:pointer-events-none
                "
              >
                {/* HEADER */}

                <div
                  className="
                    relative

                    px-4
                    py-3

                    border-b
                    border-white/[0.04]

                    text-[10px]
                    uppercase
                    tracking-[0.24em]

                    text-emerald-300/50

                    font-semibold
                  "
                >
                  Trading Instruments
                </div>

                {/* LIST */}

                <div
                  className="
                    relative

                    max-h-72
                    overflow-y-auto

                    custom-scrollbar
                  "
                >
                  {COMMON_PAIRS.filter((p) =>
                    p.toLowerCase().includes(
                      pair.toLowerCase(),
                    ),
                  )
                    .slice(0, 12)
                    .map((p) => (

                      <button
                        key={p}

                        type="button"

                        onMouseDown={() => {
                          setPair(p);
                        }}

                        className="
                          group

                          relative

                          w-full

                          flex
                          items-center
                          justify-between

                          px-4
                          py-3

                          border-b
                          border-white/[0.03]

                          hover:bg-emerald-500/[0.045]

                          transition-all
                          duration-150
                        "
                      >

                        {/* LEFT */}

                        <div
                          className="
                            flex
                            items-center
                            gap-3

                            min-w-0
                          "
                        >

                          {/* LOGO */}

                          <div
                            className="
                              shrink-0

                              transition-transform

                              group-hover:scale-105
                            "
                          >
                            <PairLogo
                              pair={p}
                              size="sm"
                            />
                          </div>

                          {/* TEXT */}

                          <div
                            className="
                            
                                text-sm
                                font-semibold

                                tracking-tight

                                text-gray-100

                                truncate
                                min-w-0
                            "
                          >

                          
                              {p}
                            

                        
                          </div>
                        </div>

                        {/* RIGHT */}

                        <div
                          className="
                            opacity-0

                            translate-x-1

                            group-hover:opacity-100
                            group-hover:translate-x-0

                            transition-all
                          "
                        >

                          <div
                            className="
                              px-2
                              py-1

                              rounded-full

                              border
                              border-emerald-400/10

                              bg-emerald-500/[0.08]

                              text-[9px]

                              font-semibold

                              uppercase

                              tracking-[0.16em]

                              text-emerald-300
                            "
                          >
                            Select
                          </div>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
              </div>
              {validationErrors.pair && <ValidationError message={validationErrors.pair} />}
            </div>

            <Select label="Timeframe" options={TIMEFRAMES.map(t => ({ value: t, label: t }))} value={timeframe} onChange={e => setTimeframe(e.target.value)} />
            <Select label="Session" options={SESSIONS.map(s => ({ value: s, label: s }))} value={session} onChange={e => setSession(e.target.value as Session)} />
            <Select label="Direction" options={DIRECTIONS.map(d => ({ value: d, label: d }))} value={direction} onChange={e => handleDirectionChange(e.target.value as Direction)} />
            <div className="flex flex-col gap-1">
              <label className="label-eyebrow !flex items-center gap-1.5">
                <Lock size={10} className="text-emerald-300/60" />
                Fixed Risk
              </label>
              <div className="input-premium flex items-center justify-between cursor-default select-none opacity-90">
                <span className="text-sm font-medium text-gray-200">
                  ${riskAmount.toLocaleString()}
                </span>
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">Monthly</span>
              </div>
              <p className="text-[9px] text-gray-600">
                Controlled in Settings → Monthly Fixed Trade Risk
              </p>
            </div>
          </div>
        </div>

        {/* Reason */}
        <div>
          <h3 className="form-section-heading">Trade Reason</h3>
          <Textarea placeholder="Describe your trade setup and reasoning..." value={reason} onChange={e => setReason(e.target.value)} rows={3} />
        </div>

        {/* Screenshots */}
        <div>
          <h3 className="form-section-heading">
            Screenshots {screenshots.length > 0 && <span className="text-gray-500 font-normal">({screenshots.length})</span>}
          </h3>
          <div
            ref={dropRef}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`dashed-drop p-5 text-center cursor-pointer ${isDragging ? 'active' : ''}`}
          >
            <ImagePlus size={24} className={`mx-auto mb-1.5 ${isDragging ? 'text-emerald-300' : 'text-gray-500'}`} />
            <p className="text-xs text-gray-300">{isDragging ? 'Drop images here' : 'Drag & drop or click to upload'}</p>
            <p className="text-[10px] text-gray-600 mt-0.5">JPG, PNG, WebP</p>
          </div>
          <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={e => { if (e.target.files) processFiles(e.target.files); e.target.value = ''; }} />

          {screenshots.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {screenshots.map((s, i) => (
                <div
                  key={`${s.name}-${i}`}
                  draggable
                  onDragStart={e => handleScreenshotDragStart(e, i)}
                  onDragOver={e => handleScreenshotDragOver(e, i)}
                  onDrop={e => handleScreenshotDrop(e, i)}
                  onDragLeave={() => setDragOverIndex(null)}
                  className={`
                    flex items-center gap-2 rounded-lg p-2 transition-all surface-soft
                    ${dragOverIndex === i ? '!border-emerald-400/45 !bg-emerald-500/[0.06]' : ''}
                  `}
                >
                  {/* Drag handle */}
                  <div className="cursor-grab active:cursor-grabbing text-gray-500 hover:text-gray-300 shrink-0 touch-none">
                    <GripVertical size={14} />
                  </div>

                  {/* Thumbnail */}
                  <div className="w-12 h-12 rounded-md overflow-hidden shrink-0 bg-[#0a0c14] border border-white/[0.06]">
                    <img src={s.preview} alt={s.name} className="w-full h-full object-cover" />
                  </div>

                  {/* Name + index */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-gray-500 font-mono">#{i + 1}</span>
                      <span className="text-xs text-gray-200 truncate">{s.name}</span>
                      {s.isExisting && <span className="text-[9px] text-emerald-300/80 bg-emerald-500/10 border border-emerald-500/20 px-1.5 rounded uppercase tracking-wider">saved</span>}
                    </div>
                  </div>

                  {/* Move controls */}
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      onClick={e => { e.stopPropagation(); moveScreenshot(i, 'up'); }}
                      disabled={i === 0}
                      className="p-0.5 rounded hover:bg-white/[0.06] text-gray-500 hover:text-gray-200 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronUp size={12} />
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); moveScreenshot(i, 'down'); }}
                      disabled={i === screenshots.length - 1}
                      className="p-0.5 rounded hover:bg-white/[0.06] text-gray-500 hover:text-gray-200 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronDown size={12} />
                    </button>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={e => { e.stopPropagation(); removeScreenshot(i); }}
                    className="p-1 rounded hover:bg-rose-500/10 text-gray-500 hover:text-rose-300 transition-colors shrink-0"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Result */}
        <div className={isResultDisabled ? 'opacity-40 pointer-events-none' : ''}>
          <h3 className="form-section-heading">Result</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Select label="Outcome" options={OUTCOMES.map(o => ({ value: o, label: o }))} value={outcome || 'BE'} onChange={e => handleOutcomeChange(e.target.value as Outcome)} />
            <div className="space-y-1">
              <label className="label-eyebrow">
                R-Multiple
                {outcome === 'Win' && <span className="text-emerald-300 ml-1 normal-case tracking-normal">(auto +)</span>}
                {outcome === 'Loss' && <span className="text-rose-300 ml-1 normal-case tracking-normal">(auto -)</span>}
                {outcome === 'BE' && <span className="text-gray-500 ml-1 normal-case tracking-normal">(locked)</span>}
              </label>
              <input
                type="number" step={0.1} min={0}
                value={rMultipleInput}
                onChange={e => handleRMultipleChange(e.target.value)}
                disabled={isRMultipleDisabled}
                className="input-premium disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Numeric only"
              />
              {validationErrors.rMultiple && <ValidationError message={validationErrors.rMultiple} />}
            </div>
            <div className="space-y-1">
              <label className="label-eyebrow">
                PnL ($)
                {outcome === 'Win' && <span className="text-emerald-300 ml-1 normal-case tracking-normal">(auto +)</span>}
                {outcome === 'Loss' && <span className="text-rose-300 ml-1 normal-case tracking-normal">(auto -)</span>}
                {outcome === 'BE' && <span className="text-gray-500 ml-1 normal-case tracking-normal">(locked)</span>}
              </label>
              <input
                type="number" step={0.01} min={0}
                value={isPnlDisabled ? '0' : pnlInput}
                onChange={e => handlePnlChange(e.target.value)}
                disabled={isPnlDisabled}
                className="input-premium disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Dollar amount"
              />
            </div>
          </div>
          {/* Preview */}
          {!isResultDisabled && (
            <div className={`mt-3 px-3 py-2 rounded-lg text-sm font-mono font-bold ${
              calculatedPnl >= 0 ? 'surface-soft-emerald !text-emerald-300' : 'surface-soft-rose !text-rose-300'
            }`}>
              {calculatedPnl >= 0 ? '+' : ''}{calculatedPnl.toFixed(2)}
              <span className="text-xs ml-1 font-normal text-gray-500">
                ({signedRMultiple >= 0 ? '+' : ''}{signedRMultiple}R x ${riskAmount})
              </span>
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <h3 className="form-section-heading">Notes</h3>
          <div className="space-y-3">
            <Select label="Emotion" options={emotionOptions} value={emotion} onChange={e => setEmotion(e.target.value as Emotion)} />
            <Textarea label="What went right" value={whatWentRight} onChange={e => setWhatWentRight(e.target.value)} rows={2} placeholder="Positive aspects of this trade..." />
            <Textarea label="What went wrong" value={whatWentWrong} onChange={e => setWhatWentWrong(e.target.value)} rows={2} placeholder="Mistakes or areas for improvement..." />
            <Textarea label="Lesson" value={lesson} onChange={e => setLesson(e.target.value)} rows={2} placeholder="Key takeaway from this trade..." />
          </div>
        </div>

        {/* Footer submit */}
        <div className="flex gap-3 pt-2">
          <Button variant="primary" size="lg" className="flex-1 gap-2" onClick={handleSubmit}>
            {isEditing ? <Edit3 size={16} /> : <Plus size={16} />}
            {isEditing ? 'Update Trade' : 'Add Trade'}
          </Button>
          <Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </motion.div>
  );
}

function ValidationError({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-1 text-rose-300 text-[10px] mt-0.5">
      <AlertCircle size={10} />
      {message}
    </div>
  );
}
