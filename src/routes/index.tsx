import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { JournalProvider, useJournal } from "@/context/JournalContext";
import { Header } from "@/components/layout/Header";
import { MobileTopBar } from "@/components/layout/MobileTopBar";
import { BottomNav  } from "@/components/layout/BottomNav";
import type {MobileTab} from "@/components/layout/BottomNav";
import { Dashboard } from "@/components/layout/Dashboard";
import { PasswordScreen } from "@/components/onboarding/PasswordScreen";
import { OnboardingScreen } from "@/components/onboarding/OnboardingScreen";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { LockMenu } from "@/components/ui/LockMenu";
import { ToastProvider } from "@/components/ui/Toast";
import { useIsMobile } from "@/hooks/useIsMobile";
import { MotionProvider } from "@/animation/MotionContext";
import ToolsPage from "@/components/tools/ToolPage";

export const Route = createFileRoute('/')({ component: Home })

function HomeContent() {
  const { view, fetchAndDecrypt, exportJournal, lock } = useJournal();
  const [initialFetchDone, setInitialFetchDone] = useState(false);
  const [activeTab, setActiveTab] = useState<MobileTab>("dashboard");
  const [isToolsPage, setToolsPage] = useState(false);
  const [showLockMenu, setShowLockMenu] = useState(false);
  const lockAnchorRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!initialFetchDone) {
      fetchAndDecrypt();
      setInitialFetchDone(true);
    }
  }, [initialFetchDone, fetchAndDecrypt]);

  const handleExportAndLock = async () => {
    await exportJournal();
    lock();
  };

  if (isToolsPage) {
    return <ToolsPage onBack={() => setToolsPage((prev) => !prev)}/>;
  }

  if (isMobile) {
    return (
      <div className="mobile-app-shell">
        <MobileTopBar
          onLockPress={() => setShowLockMenu(true)}
          onToolsPage={() => setToolsPage((prev) => !prev)}
        />

        <main className="mobile-main-content">
          <AnimatePresence mode="wait">
            {view === "loading" && <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}><LoadingScreen /></motion.div>}
            {view === "onboarding" && <motion.div key="onboarding" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}><OnboardingScreen /></motion.div>}
            {view === "password" && <motion.div key="password" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}><PasswordScreen /></motion.div>}
            {view === "dashboard" && <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}><Dashboard activeTab={activeTab} onTabChange={setActiveTab} /></motion.div>}
            {view === "error" && <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}><ErrorView /></motion.div>}
          </AnimatePresence>
        </main>

        {view === "dashboard" && (
          <BottomNav activeTab={activeTab} onChange={setActiveTab} />
        )}

        <LockMenu
          isOpen={showLockMenu}
          onClose={() => setShowLockMenu(false)}
          onExportLock={handleExportAndLock}
          onLock={lock}
        />
      </div>
    );
  }

  // Desktop layout
  return (
    <div ref={lockAnchorRef}>
      <Header onToolsPage={() => setToolsPage((prev) => !prev)}/>
      <AnimatePresence mode="wait">
        {view === "loading" && <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}><LoadingScreen /></motion.div>}
        {view === "onboarding" && <motion.div key="onboarding" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}><OnboardingScreen /></motion.div>}
        {view === "password" && <motion.div key="password" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}><PasswordScreen /></motion.div>}
        {view === "dashboard" && <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}><Dashboard /></motion.div>}
        {view === "error" && <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}><ErrorView /></motion.div>}
      </AnimatePresence>
    </div>
  );
}

function ErrorView() {
  const { error, goToOnboarding } = useJournal();
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
        className="glass-panel p-8 max-w-md text-center"
      >
        <div className="icon-tile icon-tile-danger mx-auto mb-4">
          <span className="text-lg">!</span>
        </div>
        <p className="eyebrow text-rose-300/80 mb-2">Error</p>
        <p className="text-sm text-gray-200 mb-5 leading-relaxed">{error}</p>
        <button
          onClick={goToOnboarding}
          className="btn-premium btn-secondary px-4 py-2 text-sm"
        >
          Go back
        </button>
      </motion.div>
    </div>
  );
}
function Home() {
  return (
     <MotionProvider>
      <JournalProvider>
        <ToastProvider>
          <div className="app-bg" />
          <div className="ambient-particles">
            <div className="ambient-particle" />
            <div className="ambient-particle" />
            <div className="ambient-particle" />
            <div className="ambient-particle" />
            <div className="ambient-particle" />
            <div className="ambient-particle" />
            <div className="ambient-particle" />
            <div className="ambient-particle" />
          </div>
          <div className="min-h-screen text-gray-100 relative">
            <HomeContent />
          </div>
        </ToastProvider>
      </JournalProvider>
    </MotionProvider>
  )
}
