import React, { useCallback, useEffect, useMemo, useState } from "react";
import { DEPTH_ACTS } from "./config/vitreous";
import { DICTIONARY, type Locale } from "./i18n/dictionary";
import { vitreousAudio } from "./utils/vitreousAudio";
import { AbyssBackdropCanvas } from "./components/abyss/AbyssBackdropCanvas";
import { DepthUmbilicalRuler } from "./components/umbilical/DepthUmbilicalRuler";
import { BiometricAirlockModal } from "./components/umbilical/BiometricAirlockModal";
import { AbyssalActs } from "./components/acts/AbyssalActs";
import { useMultiWallet } from "./hooks/useMultiWallet";
import {
  useVitreousChain,
  type RegisterProtocolPayload,
} from "./hooks/useVitreousChain";

export function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeActIdx, setActiveActIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [airlockOpen, setAirlockOpen] = useState(false);

  const t = DICTIONARY[locale];
  const wallet = useMultiWallet();
  const chain = useVitreousChain({
    account: wallet.account,
    provider: wallet.provider,
    ensureStudioNet: wallet.ensureStudioNet,
  });

  // Track continuous vertical scroll ratio (0.0 at 0m -> 1.0 at 4000m) to drive living backdrop mutation
  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(ratio);

      // Determine active depth act for the right-edge umbilical ruler
      let bestIdx = 0;
      let bestDist = Infinity;
      const viewportMid = window.innerHeight * 0.45;
      DEPTH_ACTS.forEach((act, idx) => {
        const el = document.getElementById(act.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - viewportMid);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      setActiveActIdx(bestIdx);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  // Auto-select initial focus specimen (prioritize NECROTIC so dissection bench & quarantine zone pop immediately)
  useEffect(() => {
    if (chain.specimens.length === 0) {
      setSelectedId(null);
      return;
    }
    const exists = chain.specimens.some((s) => s.protocol_id === selectedId);
    if (!exists) {
      const necrotic = chain.specimens.find((s) => s.status === "NECROTIC");
      setSelectedId(necrotic?.protocol_id ?? chain.specimens[0].protocol_id);
    }
  }, [chain.specimens, selectedId]);

  const selectedSpecimen = useMemo(
    () =>
      chain.specimens.find((s) => s.protocol_id === selectedId) ??
      chain.specimens[0] ??
      null,
    [chain.specimens, selectedId]
  );

  const handleJumpToAct = useCallback((actId: string) => {
    const el = document.getElementById(actId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      const idx = DEPTH_ACTS.findIndex((a) => a.id === actId);
      vitreousAudio.playGlassTap(Math.max(0, idx) / 4);
    }
  }, []);

  const handleSelectSpecimen = useCallback(
    (id: string, jumpToDissection = false) => {
      setSelectedId(id);
      vitreousAudio.playGlassTap(scrollProgress);
      if (jumpToDissection) {
        handleJumpToAct("act-dissection");
      }
    },
    [scrollProgress, handleJumpToAct]
  );

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    vitreousAudio.setEnabled(next);
  };

  const handleRegisterProtocol = async (payload: RegisterProtocolPayload) => {
    const createdId = await chain.registerProtocol(payload);
    if (createdId) {
      setSelectedId(createdId);
      handleJumpToAct("act-gallery");
    }
  };

  return (
    <div className="relative min-h-screen w-full">
      {/* Fixed 60fps Continuous Scroll-Mutating Living Abyssal Canvas */}
      <AbyssBackdropCanvas
        scrollProgress={scrollProgress}
        auditing={Boolean(chain.auditingId)}
        focusStatus={selectedSpecimen?.status ?? "VITAL"}
        pulseSignal={chain.pulseSignal}
      />

      {/* Right-Edge Physical 0m -> 4000m Depth Umbilical Ruler (Zero Top Navbar) */}
      <DepthUmbilicalRuler
        scrollProgress={scrollProgress}
        activeActIdx={activeActIdx}
        rpcStatus={chain.rpcStatus}
        account={wallet.account}
        isCorrectNetwork={wallet.isCorrectNetwork}
        audioEnabled={audioEnabled}
        locale={locale}
        t={t}
        onJumpToAct={handleJumpToAct}
        onOpenAirlock={() => setAirlockOpen(true)}
        onToggleAudio={handleToggleAudio}
        onToggleLocale={() => setLocale((l) => (l === "en" ? "zh" : "en"))}
        onRefreshChain={() => void chain.refreshSpecimens()}
      />

      {/* 5 Visually Mutating Abyssal Scrollytelling Acts */}
      <AbyssalActs
        specimens={chain.specimens}
        selectedSpecimen={selectedSpecimen}
        stats={chain.stats}
        rpcStatus={chain.rpcStatus}
        isSandboxMode={chain.isSandboxMode}
        account={wallet.account}
        isConnected={wallet.isConnected}
        isCorrectNetwork={wallet.isCorrectNetwork}
        auditingId={chain.auditingId}
        clawbackBusyId={chain.clawbackBusyId}
        txFeedback={chain.txFeedback}
        locale={locale}
        t={t}
        onSelectSpecimen={handleSelectSpecimen}
        onJumpToAct={handleJumpToAct}
        onOpenAirlock={() => setAirlockOpen(true)}
        onAuditProtocol={(id) => void chain.auditProtocol(id)}
        onExecuteClawback={(id) => void chain.executeClawback(id)}
        onRegisterProtocol={handleRegisterProtocol}
        onResetTx={chain.resetTxFeedback}
      />

      {/* Pressurized Side-Wall Glass Biometric Airlock Chamber */}
      <BiometricAirlockModal
        open={airlockOpen}
        scrollProgress={scrollProgress}
        t={t}
        wallets={wallet.wallets}
        activeWallet={wallet.activeWallet}
        account={wallet.account}
        isCorrectNetwork={wallet.isCorrectNetwork}
        connecting={wallet.connecting}
        walletError={wallet.walletError}
        onClose={() => {
          wallet.clearWalletError();
          setAirlockOpen(false);
        }}
        onConnect={wallet.connectWallet}
        onDisconnect={wallet.disconnectWallet}
        onSwitchNetwork={() => wallet.ensureStudioNet()}
      />
    </div>
  );
}

export default App;
