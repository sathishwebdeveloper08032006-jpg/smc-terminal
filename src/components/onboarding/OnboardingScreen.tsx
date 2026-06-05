import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Shield, RefreshCw, Plus, Upload, FileKey } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { useJournal } from '../../context/JournalContext';

export function OnboardingScreen() {
  const { retryFetch, selectedYear, isLoading, error } = useJournal();

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
        className="w-full max-w-lg space-y-4"
      >
        <div className="text-center mb-2">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2, stiffness: 200, damping: 18 }}
            className="relative w-20 h-20 mx-auto mb-5"
          >
            <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-3xl" />
            <div className="relative w-full h-full rounded-2xl bg-gradient-to-b from-emerald-500/15 to-emerald-500/5 border border-emerald-500/30 flex items-center justify-center shadow-[0_0_40px_-8px_rgba(16,185,129,0.55)] glow-pulse">
              <Shield size={32} className="text-emerald-400" />
            </div>
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-100 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>No Vault Found</h2>
          <p className="text-sm text-gray-500 leading-relaxed max-w-[320px] mx-auto">
            No encrypted vault found for <span className="text-emerald-400 font-medium">trading-journal-{selectedYear}</span>.
          </p>
        </div>

        {error && error !== 'DATA_NOT_FOUND' && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg shadow-[0_0_24px_-10px_rgba(244,63,94,0.6)] px-3 py-2"
          >
            {error}
          </motion.div>
        )}

        <CreateJournalCard />
        <ImportFileCard />

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div className="icon-tile icon-tile-amber">
              <RefreshCw size={18} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-200">Retry Vault Fetch</h3>
              <p className="text-xs text-gray-500">Re-attempt loading the yearly vault</p>
            </div>
            <Button variant="secondary" size="sm" onClick={retryFetch} loading={isLoading}>
              Retry
            </Button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}

function CreateJournalCard() {
  const { createNewJournal, isLoading, selectedYear } = useJournal();
  const [showForm, setShowForm] = useState(false);
  const [pwd, setPwd] = useState('');

  const handleCreate = () => {
    if (!pwd) return;
    createNewJournal(pwd);
  };

  if (showForm) {
    return (
      <GlassCard className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="icon-tile">
            <Plus size={18} className="text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-100">Create New Vault</h3>
            <p className="text-xs text-gray-500">Set up an encrypted vault for {selectedYear}</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="block text-[10px] font-medium text-gray-500 uppercase tracking-wider">Encryption Password</label>
            <input
              type="password"
              placeholder="Enter encryption password"
              value={pwd}
              onChange={e => setPwd(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              autoFocus
              className="input-premium"
            />
            <p className="text-[9px] text-gray-600">Monthly fixed risk values can be configured in Settings after creation.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="primary" size="md" className="flex-1" onClick={handleCreate} loading={isLoading} disabled={!pwd}>
              Create & Download
            </Button>
            <Button variant="ghost" size="md" onClick={() => { setShowForm(false); setPwd(''); }}>
              Cancel
            </Button>
          </div>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard hover className="p-4 cursor-pointer" onClick={() => setShowForm(true)}>
      <div className="flex items-center gap-3">
        <div className="icon-tile">
          <Plus size={18} className="text-emerald-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-gray-200">Create New Vault</h3>
          <p className="text-xs text-gray-500">Start an encrypted vault for {selectedYear}</p>
        </div>
      </div>
    </GlassCard>
  );
}

function ImportFileCard() {
  const { importEncryptedFile, isLoading } = useJournal();
  const [showImport, setShowImport] = useState(false);
  const [pwd, setPwd] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = () => {
    if (selectedFile && pwd) {
      importEncryptedFile(selectedFile, pwd);
    }
  };

  if (showImport) {
    return (
      <GlassCard className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="icon-tile icon-tile-blue">
            <Upload size={18} className="text-cyan-300" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-100">Import Encrypted Vault</h3>
            <p className="text-xs text-gray-500">Load an existing .enc.json file from your device</p>
          </div>
        </div>
        <div className="space-y-3">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="dashed-drop p-4 text-center cursor-pointer"
          >
            <FileKey size={24} className="mx-auto text-emerald-300/70 mb-2" />
            <p className="text-xs text-gray-300">
              {selectedFile ? selectedFile.name : 'Click to select .enc.json file'}
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.enc.json"
            className="hidden"
            onChange={e => {
              const file = e.target.files?.[0];
              if (file) setSelectedFile(file);
            }}
          />
          <input
            type="password"
            placeholder="Enter password for this file"
            value={pwd}
            onChange={e => setPwd(e.target.value)}
            className="input-premium"
          />

          <div className="flex gap-2">
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              onClick={handleImport}
              loading={isLoading}
              disabled={!selectedFile || !pwd}
            >
              <Upload size={14} className="inline mr-1" />
              Import & Decrypt
            </Button>
            <Button variant="ghost" size="md" onClick={() => { setShowImport(false); setSelectedFile(null); setPwd(''); }}>
              Cancel
            </Button>
          </div>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard hover className="p-4 cursor-pointer" onClick={() => setShowImport(true)}>
      <div className="flex items-center gap-3">
        <div className="icon-tile icon-tile-blue">
          <Upload size={18} className="text-cyan-300" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-gray-200">Import Encrypted Vault</h3>
          <p className="text-xs text-gray-500">Load an existing .enc.json from your device</p>
        </div>
      </div>
    </GlassCard>
  );
}
