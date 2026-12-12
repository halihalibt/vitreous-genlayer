import React, { useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  ExternalLink,
  Fingerprint,
  FolderX,
  Loader2,
  Lock,
  RefreshCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  formatGenTotal,
  formatShortAddress,
  parseNumericGen,
  type ProtocolSpecimen,
  type VaultStats,
} from "../../config/vitreous";
import type { Locale, VitreousDict } from "../../i18n/dictionary";
import type {
  RegisterProtocolPayload,
  TxFeedbackState,
} from "../../hooks/useVitreousChain";
import { SpecimenJarCanvas } from "../specimens/SpecimenJarCanvas";
import { SynapseOscilloscope } from "../abyss/SynapseOscilloscope";
import { SlideToClawbackLatch } from "./SlideToClawbackLatch";

interface AbyssalActsProps {
  specimens: ProtocolSpecimen[];
  selectedSpecimen: ProtocolSpecimen | null;
  stats: VaultStats;
  rpcStatus: "syncing" | "live" | "sandbox" | "offline";
  isSandboxMode: boolean;
  account: string | null;
  isConnected: boolean;
  isCorrectNetwork: boolean;
  auditingId: string | null;
  clawbackBusyId: string | null;
  txFeedback: TxFeedbackState;
  locale: Locale;
  t: VitreousDict;
  onSelectSpecimen: (id: string, jumpToDissection?: boolean) => void;
  onJumpToAct: (actId: string) => void;
  onOpenAirlock: () => void;
  onAuditProtocol: (id: string) => void;
  onExecuteClawback: (id: string) => void;
  onRegisterProtocol: (payload: RegisterProtocolPayload) => Promise<void>;
  onResetTx: () => void;
}

export const AbyssalActs: React.FC<AbyssalActsProps> = ({
  specimens,
  selectedSpecimen,
  stats,
  rpcStatus,
  isSandboxMode,
  account,
  isConnected,
  isCorrectNetwork,
  auditingId,
  clawbackBusyId,
  txFeedback,
  t,
  onSelectSpecimen,
  onJumpToAct,
  onOpenAirlock,
  onAuditProtocol,
  onExecuteClawback,
  onRegisterProtocol,
  onResetTx,
}) => {
  const galleryTrackRef = useRef<HTMLDivElement | null>(null);

  // Act 05 Decompression Hatch Form State
  const [name, setName] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [docsUrl, setDocsUrl] = useState("");
  const [escrowAmount, setEscrowAmount] = useState("");
  const [daoRecipient, setDaoRecipient] = useState("");
  const [grantScope, setGrantScope] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const declaredTotal = specimens.reduce((total, item) => total + parseNumericGen(item.escrow_amount), 0);
  const eligibleTotal = specimens.reduce(
    (total, item) => total + (item.clawback_executed ? 0 : parseNumericGen(item.escrow_amount) * item.clawback_bps / 10000),
    0,
  );

  const necroticTarget = selectedSpecimen && selectedSpecimen.clawback_bps > 0
    ? selectedSpecimen
    : specimens.find((item) => item.status === "NECROTIC" && item.clawback_bps > 0);

  const activeAuditBusy = Boolean(
    selectedSpecimen && auditingId === selectedSpecimen.protocol_id
  );

  const registerBusy =
    txFeedback.action === "register" &&
    txFeedback.phase !== "IDLE" &&
    txFeedback.phase !== "FINALIZED" &&
    txFeedback.phase !== "FAILED";

  const scrollGallery = (dir: -1 | 1) => {
    const el = galleryTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  const getTxMessage = () => {
    if (txFeedback.phase === "SWITCHING_NETWORK") return t.txSwitching;
    if (txFeedback.phase === "AWAITING_SIGNATURE") return t.txSign;
    if (txFeedback.phase === "SUBMITTED") return t.txSubmitted;
    if (txFeedback.phase === "PROBING_WEB") return t.txProbing;
    if (txFeedback.phase === "SYNAPSE_CONSENSUS") return t.txConsensus;
    if (txFeedback.phase === "FINALIZED") return txFeedback.error || (isSandboxMode ? t.chainSandbox : t.txFinalized);
    return txFeedback.error || t.txFailed;
  };

  const handleEnlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || !escrowAmount.trim() || !daoRecipient.trim() || !grantScope.trim()) {
      setFormError("Complete codename, declared amount, proposed recipient, and grant scope.");
      return;
    }
    if (!repoUrl.trim().startsWith("https://") || !docsUrl.trim().startsWith("https://")) {
      setFormError("Both Repository URL and Documentation URL must start with https://");
      return;
    }
    await onRegisterProtocol({
      name,
      repoUrl,
      docsUrl,
      escrowAmount,
      daoRecipient,
      grantScope,
    });
    setName("");
    setGrantScope("");
  };

  // Build 20-cell clinical vitality consensus matrix for Act 03
  const filledCells = selectedSpecimen
    ? Math.round((selectedSpecimen.motility_score / 100) * 20)
    : 0;

  return (
    <main className="relative z-10 w-full pr-12 sm:pr-20">
      {/* =========================================================================
          ACT 01 · 0m // STERILE GLACIAL SURFACE LEVEL (SWISS GALLERY POSTER)
         ========================================================================= */}
      <section
        id="act-surface"
        className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-between px-6 py-10 sm:px-14 sm:py-14"
      >
        {/* Top Sterile Editorial Header (Zero Pill Navbar) */}
        <div className="max-w-2xl">
          <div className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#1c404e]/75">
            {t.surfaceBadge}
          </div>

          <h1 className="mt-3 font-display text-5xl font-bold tracking-[-0.02em] text-[#091820] sm:text-[74px] sm:leading-[0.98]">
            VITREOUS <span className="font-light text-[#276072]/60">//</span>
          </h1>

          <p className="mt-3 max-w-xl font-mono text-[11px] font-medium tracking-[0.14em] text-[#173b49]/80 sm:text-xs">
            {t.brandSub}
          </p>

          <div className="mt-4 inline-flex items-center gap-2.5 border border-[#143a48]/18 bg-white/55 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#184452] backdrop-blur-md">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                rpcStatus === "live"
                  ? "bg-teal-500 shadow-[0_0_8px_#14b8a6]"
                  : "bg-amber-500"
              }`}
            />
            <span>{t.surfaceLightLabel}</span>
            <span className="opacity-35">|</span>
            <span>
              {rpcStatus === "live"
                ? t.chainLive
                : rpcStatus === "sandbox"
                  ? t.chainSandbox
                  : rpcStatus === "offline" ? t.chainOffline : t.chainSyncing}
            </span>
          </div>
        </div>

        {txFeedback.txHash && (
          <div role="status" className="mt-4 break-all font-mono text-xs">
            {getTxMessage()}{" "}
            <a className="underline" href={`https://explorer-studio.genlayer.com/tx/${txFeedback.txHash}`} target="_blank" rel="noreferrer">
              {txFeedback.txHash}
            </a>
          </div>
        )}

        {/* Left Clinical Glass Slide Stack + Diegetic Biometric Airlock Seal */}
        <div className="my-8 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {/* Slide 1: Total Escrow Locked */}
            <div className="vitreous-slide-light flex items-center gap-4 rounded-xl px-5 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#143a48]/15 bg-white/70 text-[#194d5c]">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <div className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#1e4b5b]/70">
                  {t.metricEscrowLocked}
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0a1d26]">
                  {rpcStatus === "offline" || rpcStatus === "syncing" ? "—" : formatGenTotal(declaredTotal)}
                </div>
              </div>
            </div>

            {/* Slide 2: Monitored Specimens */}
            <div className="vitreous-slide-light flex items-center gap-4 rounded-xl px-5 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#143a48]/15 bg-white/70 text-[#194d5c]">
                <Eye className="h-4 w-4" />
              </div>
              <div className="flex flex-1 items-baseline justify-between gap-4">
                <div>
                  <div className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#1e4b5b]/70">
                    {t.metricMonitored}
                  </div>
                  <div className="mt-0.5 font-display text-2xl font-bold text-[#0a1d26]">
                    {rpcStatus === "offline" || rpcStatus === "syncing" ? "—" : stats.total_protocols}
                  </div>
                </div>
                <div className="font-mono text-[10px] text-[#1b4e5e]/75">
                  {rpcStatus === "live" || isSandboxMode ? `${stats.vital_count} VITAL · ${stats.necrotic_count} NECROTIC` : "—"}
                </div>
              </div>
            </div>

            {/* Slide 3: Eligible / Reclaimed */}
            <div className="vitreous-slide-light flex items-center gap-4 rounded-xl px-5 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-rose-500/25 bg-rose-50/75 text-rose-700">
                <RefreshCcw className="h-4 w-4" />
              </div>
              <div>
                <div className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#1e4b5b]/70">
                  {t.metricClawedBack}
                </div>
                <div className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0a1d26]">
                  {rpcStatus === "offline" || rpcStatus === "syncing" ? "—" : formatGenTotal(eligibleTotal)}
                </div>
              </div>
            </div>

            {/* Diegetic Biometric Airlock Seal (Replaces conventional top-right wallet button) */}
            <button
              type="button"
              onClick={onOpenAirlock}
              className="vitreous-airlock-seal group flex w-full items-center justify-between rounded-xl px-5 py-3.5 text-left transition hover:border-teal-600/50 hover:bg-white/90"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                    account
                      ? "border-teal-500/50 bg-teal-500/15 text-teal-700"
                      : "border-[#143a48]/25 bg-white/75 text-[#143a48] group-hover:border-teal-600"
                  }`}
                >
                  <Fingerprint className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#0c232e]">
                    {account
                      ? `${t.airlockOpen} · ${formatShortAddress(account)}`
                      : t.airlockSealed}
                  </div>
                  <div className="font-mono text-[9.5px] text-[#1c4a5a]/70">
                    {account && !isCorrectNetwork
                      ? t.switchStudioNet
                      : t.airlockSub}
                  </div>
                </div>
              </div>
              <span
                className={`h-2 w-2 rounded-full ${
                  account
                    ? isCorrectNetwork
                      ? "bg-teal-500 shadow-[0_0_10px_#14b8a6]"
                      : "bg-amber-500"
                    : "bg-[#1c4a5a]/30 group-hover:bg-teal-500"
                }`}
              />
            </button>
          </div>

          {/* Right open negative space letting the translucent glass jellyfish & dendrites breathe */}
          <div className="hidden lg:col-span-7 lg:block" />
        </div>

        {/* Bottom Descent Scroll Cue */}
        <div className="flex items-center justify-between border-t border-[#143a48]/14 pt-4">
          <button
            type="button"
            onClick={() => onJumpToAct("act-gallery")}
            className="group inline-flex items-center gap-2.5 font-mono text-[10.5px] font-semibold tracking-[0.18em] text-[#143a48]/80 transition hover:text-[#081a24]"
          >
            <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-1" />
            <span>{t.scrollCue}</span>
          </button>
          <span className="hidden font-mono text-[10px] tracking-[0.16em] text-[#143a48]/55 sm:inline">
            SCROLL CONTINUOUSLY · BACKGROUND MUTATES 0m → 4000m
          </span>
        </div>
      </section>

      {/* =========================================================================
          ACT 02 · 900m // TRANSLUCENT SPECIMEN GALLERY (FORMALIN AQUA)
         ========================================================================= */}
      <section
        id="act-gallery"
        className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-6 py-20 sm:px-14"
      >
        <div className="mb-10 text-center">
          <div className="font-mono text-[10.5px] font-semibold tracking-[0.24em] text-[#0f3440]/75">
            [02] DEPTH // 900m FORMALIN COLUMN
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[0.06em] text-[#08222c] sm:text-4xl">
            {t.galleryHeading}
          </h2>
          <p className="mt-2 font-mono text-[11px] tracking-[0.16em] text-[#123d4a]/80">
            {t.gallerySub}
          </p>
        </div>

        {/* Horizontal Parallax Glass Jar Gallery with Flanking Hardware Steppers */}
        <div className="relative flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => scrollGallery(-1)}
            aria-label="Scroll Specimens Left"
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/35 text-[#0b2a36] backdrop-blur-md transition hover:bg-white/75 md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            ref={galleryTrackRef}
            className="vitreous-scroll flex flex-1 snap-x snap-mandatory gap-6 overflow-x-auto pb-4 pt-2"
          >
            {specimens.map((item, idx) => {
              const isSelected = selectedSpecimen?.protocol_id === item.protocol_id;
              const statusTone =
                item.status === "VITAL"
                  ? "text-teal-900 border-teal-700/35 bg-teal-400/20"
                  : item.status === "DORMANT"
                    ? "text-amber-950 border-amber-700/35 bg-amber-300/25"
                    : item.status === "NECROTIC"
                      ? "text-rose-950 border-rose-700/40 bg-rose-400/25"
                      : "text-slate-900 border-slate-700/30 bg-white/40";

              return (
                <article
                  key={item.protocol_id}
                  onClick={() => onSelectSpecimen(item.protocol_id, false)}
                  className={`specimen-jar-frame group relative flex w-[285px] shrink-0 cursor-pointer snap-center flex-col rounded-2xl p-5 transition duration-300 sm:w-[310px] ${
                    isSelected
                      ? "ring-2 ring-white/90 shadow-[0_32px_68px_rgba(8,36,46,0.28)] -translate-y-1.5"
                      : "hover:-translate-y-1 hover:border-white/80"
                  }`}
                >
                  {/* Specimen Index & Live Status Tag */}
                  <div className="mb-3 flex items-center justify-between font-mono text-[10px]">
                    <span
                      className={`border px-2 py-0.5 font-semibold tracking-wider ${statusTone}`}
                    >
                      {t.statusLabels[item.status] ?? item.status}
                    </span>
                    <span className="font-semibold tracking-widest text-[#0d3340]/65">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Cylindrical Glass Jar with Metallic Lid & Procedural Living Organism */}
                  <div className="mx-auto flex w-full max-w-[210px] flex-col items-center">
                    <div className="specimen-lid z-10 h-6 w-[78%]" />
                    <div className="specimen-cylinder -mt-1.5 h-[235px] w-full">
                      <SpecimenJarCanvas
                        status={item.status}
                        motilityScore={item.motility_score}
                        auditing={auditingId === item.protocol_id}
                      />
                    </div>
                  </div>

                  {/* Clinical Specimen Label Plate */}
                  <div className="mt-4 text-center">
                    <div className="font-display text-lg font-bold tracking-[0.06em] text-[#07212b]">
                      {item.name}
                    </div>
                    <div className="mt-0.5 font-mono text-[10.5px] font-semibold tracking-[0.12em] text-[#113a48]/80">
                      [{item.status} // {item.motility_score}% {t.motilityLabel}]
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#113a48]/65">
                      {item.escrow_amount}
                    </div>
                  </div>

                  {/* Direct Action to Load Specimen into 2000m Dissection Bench */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSpecimen(item.protocol_id, true);
                    }}
                    className={`mt-4 w-full rounded-lg border py-2 font-mono text-[10px] font-semibold tracking-[0.14em] transition ${
                      isSelected
                        ? "border-[#0b2e3a] bg-[#0b2e3a] text-[#e6f7fa]"
                        : "border-[#0b2e3a]/25 bg-white/45 text-[#0b2e3a] hover:bg-[#0b2e3a] hover:text-white"
                    }`}
                  >
                    {isSelected ? t.activeSpecimenTag : t.inspectSpecimen}
                  </button>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollGallery(1)}
            aria-label="Scroll Specimens Right"
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/35 text-[#0b2a36] backdrop-blur-md transition hover:bg-white/75 md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* =========================================================================
          ACT 03 · 2000m // NEURAL DISSECTION & AUDIT BENCH (X-RAY CLINICAL)
         ========================================================================= */}
      <section
        id="act-dissection"
        className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-6 py-20 sm:px-14"
      >
        <div className="mb-8 text-center">
          <div className="font-mono text-[10.5px] font-semibold tracking-[0.24em] text-teal-200/70">
            [03] DEPTH // 2000m X-RAY NEURAL LABORATORY
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[0.06em] text-[#e8f6f9] sm:text-4xl">
            {t.dissectionHeading}
          </h2>
          <p className="mt-2 font-mono text-[11px] tracking-[0.16em] text-[#a6d4de]/75">
            {t.dissectionSub}
          </p>
        </div>

        {/* Inline Specimen Selector Strip */}
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
          {specimens.map((sp) => {
            const active = selectedSpecimen?.protocol_id === sp.protocol_id;
            return (
              <button
                key={sp.protocol_id}
                type="button"
                onClick={() => onSelectSpecimen(sp.protocol_id, false)}
                className={`border px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] transition ${
                  active
                    ? "border-teal-300/75 bg-teal-400/20 text-white"
                    : "border-white/15 bg-[#0c2430]/55 text-[#a4ced8]/75 hover:border-white/35 hover:text-white"
                }`}
              >
                {sp.protocol_id} · {sp.name} [{sp.status}]
              </button>
            );
          })}
        </div>

        {/* Main Clinical Neural Dissection Bench */}
        {selectedSpecimen && (
          <div className="vitreous-dissection-bench mx-auto w-full max-w-[1060px] rounded-2xl p-5 sm:p-7">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* LEFT PANE: LIVE WEB CAPTURE STREAM */}
              <div className="flex flex-col justify-between rounded-xl border border-teal-200/20 bg-[#081b25]/80 p-5 font-mono text-[11px]">
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[10px] tracking-[0.16em] text-teal-200/80">
                    <span className="inline-flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-teal-300" />
                      <span>{t.liveCaptureLabel}</span>
                    </span>
                    <span className="text-slate-400">
                      {selectedSpecimen.protocol_id} // {selectedSpecimen.source_status}
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2.5 leading-relaxed text-[#c6e4ec]">
                    <div>
                      <div className="text-[9.5px] text-teal-300/65">
                        &gt; REPOSITORY SOURCE
                      </div>
                      <a
                        href={selectedSpecimen.repo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 inline-flex max-w-full items-center gap-1.5 truncate text-teal-200 underline-offset-2 hover:underline"
                      >
                        <span className="truncate">{selectedSpecimen.repo_url}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </div>

                    <div>
                      <div className="text-[9.5px] text-teal-300/65">
                        &gt; LIVE DOCUMENTATION SOURCE
                      </div>
                      <a
                        href={selectedSpecimen.docs_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 inline-flex max-w-full items-center gap-1.5 truncate text-teal-200 underline-offset-2 hover:underline"
                      >
                        <span className="truncate">{selectedSpecimen.docs_url}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </div>

                    <div className="border-t border-white/10 pt-2.5">
                      <div className="text-[9.5px] text-teal-300/65">
                        &gt; CAPTURED EXCERPT
                      </div>
                      <p className="mt-1 text-[11px] text-[#d8eef3]/90">
                        {selectedSpecimen.source_excerpt}
                      </p>
                    </div>

                    <div className="border-t border-white/10 pt-2.5">
                      <div className="text-[9.5px] text-teal-300/65">
                        &gt; AI SENTINEL EVALUATION
                      </div>
                      <p className="mt-1 text-[11px] text-white/90">
                        {selectedSpecimen.autopsy_summary}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedSpecimen.activity_source && (
                  <div className="mt-2 break-all font-mono text-xs">
                    <a className="underline" href={selectedSpecimen.activity_source} target="_blank" rel="noreferrer">
                      GitHub API
                    </a>{" · "}{selectedSpecimen.last_activity_at || "UNKNOWN"}
                  </div>
                )}
                {selectedSpecimen.soft_rug_signal && (
                  <div className="mt-4 flex items-start gap-2 border border-rose-400/40 bg-rose-950/45 px-3 py-2 text-[10.5px] text-rose-200">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span>{selectedSpecimen.soft_rug_signal}</span>
                  </div>
                )}
              </div>

              {/* RIGHT PANE: REAL-TIME SYNAPSE CONSENSUS OSCILLOSCOPE + MATRIX */}
              <div className="flex flex-col justify-between rounded-xl border border-teal-200/20 bg-[#081b25]/80 p-5">
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.16em] text-teal-200/80">
                    <span>{t.consensusTraceLabel}</span>
                    <span>RUNS: {selectedSpecimen.audit_runs}</span>
                  </div>

                  {/* Live ECG / Synapse Oscilloscope */}
                  <div className="mt-3 overflow-hidden rounded-lg border border-teal-200/15 bg-[#051219]/90 p-2">
                    <SynapseOscilloscope
                      status={selectedSpecimen.status}
                      motilityScore={selectedSpecimen.motility_score}
                      auditing={activeAuditBusy}
                    />
                  </div>

                  {/* 20-Cell Validator Consensus Vitality Grid */}
                  <div className="mt-4 grid grid-cols-10 gap-1.5">
                    {Array.from({ length: 20 }, (_, i) => {
                      const lit = i < filledCells;
                      const cellClass = !lit
                        ? "border-white/10 bg-white/[0.03]"
                        : selectedSpecimen.status === "NECROTIC"
                          ? "border-rose-400/60 bg-rose-500/45"
                          : selectedSpecimen.status === "DORMANT"
                            ? "border-amber-300/60 bg-amber-400/45"
                            : "border-teal-300/70 bg-teal-300/55 shadow-[0_0_8px_rgba(94,234,212,0.35)]";
                      return (
                        <div
                          key={i}
                          className={`h-3.5 rounded-[2px] border transition-colors ${cellClass}`}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-4 flex items-center justify-between font-mono text-xs">
                    <span className="tracking-[0.14em] text-[#a8d4de]/80">
                      {t.consensusVoteLabel}:{" "}
                      <strong className="text-white">
                        {selectedSpecimen.inactive_days === null ? "—" : `${selectedSpecimen.motility_score}/100`}
                      </strong>
                    </span>
                    <span
                      className={`font-bold tracking-[0.16em] ${
                        selectedSpecimen.status === "NECROTIC"
                          ? "text-rose-400"
                          : selectedSpecimen.status === "DORMANT"
                            ? "text-amber-300"
                            : selectedSpecimen.status === "VITAL"
                              ? "text-teal-300"
                              : "text-slate-300"
                      }`}
                    >
                      {selectedSpecimen.status}
                    </span>
                  </div>
                </div>

                {/* Grant Escrow & Dormancy Quick Readout */}
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3.5 font-mono text-[10.5px]">
                  <div>
                    <div className="text-[#8cbac6]/65">DECLARED AMOUNT</div>
                    <div className="mt-0.5 font-semibold text-white">
                      {selectedSpecimen.escrow_amount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#8cbac6]/65">DAYS SINCE LAST GITHUB PUSH</div>
                    <div className="mt-0.5 font-semibold text-white">
                      {selectedSpecimen.inactive_days ?? "—"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live StudioNet Transaction Lifecycle Telemetry Bar */}
            {txFeedback.action === "audit" &&
              txFeedback.phase !== "IDLE" &&
              txFeedback.targetProtocolId === selectedSpecimen.protocol_id && (
                <div
                  className={`mt-4 flex items-center justify-between rounded-lg border px-4 py-2.5 font-mono text-[11px] ${
                    txFeedback.phase === "FAILED"
                      ? "border-rose-400/50 bg-rose-950/55 text-rose-200"
                      : txFeedback.phase === "FINALIZED"
                        ? "border-teal-300/50 bg-teal-950/45 text-teal-200"
                        : "border-cyan-300/40 bg-cyan-950/40 text-cyan-100"
                  }`}
                >
                  <span className="truncate">{getTxMessage()}</span>
                  {(txFeedback.phase === "FAILED" ||
                    txFeedback.phase === "FINALIZED") && (
                    <button type="button" onClick={onResetTx} className="ml-3">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}

            {/* Tactile Surgical Membrane Trigger Switch */}
            <div className="mt-6 flex justify-center">
              {isConnected || isSandboxMode ? (
                <button
                  type="button"
                  disabled={activeAuditBusy}
                  onClick={() => onAuditProtocol(selectedSpecimen.protocol_id)}
                  className="vitreous-membrane-switch inline-flex items-center gap-2.5 rounded-xl px-7 py-3 font-mono text-xs font-bold tracking-[0.14em] text-[#08222d] transition hover:scale-[1.015] active:scale-[0.99] disabled:opacity-60"
                >
                  {activeAuditBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
                      <span>{t.auditingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Activity className="h-4 w-4 text-teal-700" />
                      <span>
                        {isSandboxMode ? t.sandboxAuditBtn : t.triggerAuditBtn}
                      </span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAirlock}
                  className="vitreous-membrane-switch inline-flex items-center gap-2.5 rounded-xl px-7 py-3 font-mono text-xs font-bold tracking-[0.14em] text-[#08222d] transition hover:scale-[1.015]"
                >
                  <Fingerprint className="h-4 w-4 text-teal-700" />
                  <span>{t.connectToAuditBtn}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* =========================================================================
          ACT 04 · 3100m // CALCIFIED NECROTIC ZONE (FROST QUARANTINE + SLIDE LATCH)
         ========================================================================= */}
      <section
        id="act-necrotic"
        className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-6 py-20 sm:px-14"
      >
        <div className="mb-10 text-center">
          <div className="font-mono text-[10.5px] font-semibold tracking-[0.24em] text-rose-300/75">
            [04] DEPTH // 3100m CRYOGENIC QUARANTINE
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[0.06em] text-[#eaf2f7] sm:text-4xl">
            {t.necroticHeading}
          </h2>
          <p className="mt-2 font-mono text-[11px] tracking-[0.16em] text-[#b4ccd8]/75">
            {t.necroticSub}
          </p>
        </div>

        {necroticTarget && (
          <div className="mx-auto grid w-full max-w-[1080px] grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* LEFT: Frozen Specimen Chamber & Forensic Necrotic Stamp */}
            <div className="vitreous-quarantine-slab relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 lg:col-span-6">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold tracking-[0.16em] text-white">
                  {necroticTarget.name}
                </span>
                <span className="text-[10px] text-rose-300/85">
                  {necroticTarget.protocol_id} // {necroticTarget.motility_score}% MOTILITY
                </span>
              </div>

              <div className="relative my-5 flex items-center gap-5">
                {/* Dark Cryogenic Jar View */}
                <div className="specimen-cylinder h-48 w-36 shrink-0 border-white/30">
                  <SpecimenJarCanvas
                    status={necroticTarget.status}
                    motilityScore={necroticTarget.motility_score}
                    darkChamber
                  />
                </div>

                {/* Stamped Clinical Seal Overlay */}
                <div className="flex-1 space-y-3">
                  <div className="necrotic-stamp inline-block px-4 py-2 font-mono">
                    <div className="text-xl font-bold tracking-[0.18em]">
                      {necroticTarget.status === "NECROTIC"
                        ? t.stampMain
                        : necroticTarget.status}
                    </div>
                    <div className="text-[9.5px] tracking-[0.16em]">
                      {t.stampSub}
                    </div>
                  </div>

                  <p className="font-mono text-[11px] leading-relaxed text-[#c2d7e2]/85">
                    {necroticTarget.autopsy_summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] text-[#9eb8c6]/70">
                <span>RECIPIENT: {formatShortAddress(necroticTarget.dao_recipient)}</span>
                <span>DECLARED: {necroticTarget.escrow_amount}</span>
              </div>
            </div>

            {/* RIGHT: Clinical Telemetry Strips + Physical Glass Slide-to-Clawback Latch */}
            <div className="flex flex-col justify-between gap-3.5 lg:col-span-6">
              <div className="vitreous-quarantine-slab space-y-3 rounded-2xl p-5 font-mono text-xs">
                <div className="flex items-center gap-3 border-b border-white/10 pb-3 text-[#d8e8f0]">
                  <Clock className="h-4 w-4 text-rose-400" />
                  <span>
                    <strong className="text-white">
                      {necroticTarget.inactive_days ?? "—"}
                    </strong>{" "}
                    {t.noCodeDays}
                  </span>
                </div>

                <div className="flex items-center gap-3 border-b border-white/10 pb-3 text-[#d8e8f0]">
                  <FolderX className="h-4 w-4 text-rose-400" />
                  <span>{t.repoStatusAbandoned}</span>
                </div>

                <div className="flex items-center gap-3 text-[#d8e8f0]">
                  <ShieldCheck
                    className={`h-4 w-4 ${
                      necroticTarget.clawback_executed
                        ? "text-teal-300"
                        : "text-amber-300"
                    }`}
                  />
                  <span>
                    {necroticTarget.clawback_executed
                      ? t.escrowStatusExecuted
                      : `${t.escrowStatusReady} · ${necroticTarget.clawback_bps / 100}%`}
                  </span>
                </div>
              </div>

              {/* Physical Quarantine Clawback Latch Box */}
              <div className="vitreous-quarantine-slab rounded-2xl p-5">
                <div className="mb-3 flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.16em] text-[#a8c6d4]">
                  <span>{t.clawbackWindowLabel}</span>
                  <span className="text-white">{necroticTarget.escrow_amount}</span>
                </div>

                <SlideToClawbackLatch
                  executed={necroticTarget.clawback_executed}
                  busy={clawbackBusyId === necroticTarget.protocol_id}
                  disabled={
                    necroticTarget.status !== "NECROTIC" &&
                    necroticTarget.clawback_bps === 0
                  }
                  needsWallet={!isSandboxMode && !isConnected}
                  promptLabel={t.slidePrompt}
                  confirmedLabel={t.slideConfirmed}
                  executingLabel={t.slideExecuting}
                  connectLabel={t.connectToAuditBtn}
                  onTriggerClawback={() =>
                    onExecuteClawback(necroticTarget.protocol_id)
                  }
                  onOpenAirlock={onOpenAirlock}
                />

                {txFeedback.action === "clawback" &&
                  txFeedback.phase === "FAILED" &&
                  txFeedback.error && (
                    <div className="mt-2.5 font-mono text-[10.5px] text-rose-300">
                      {txFeedback.error}
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =========================================================================
          ACT 05 · 4000m // ABYSSAL VAULT & DECOMPRESSION ENLISTMENT HATCH
         ========================================================================= */}
      <section
        id="act-vault"
        className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col justify-center px-6 py-20 sm:px-14"
      >
        <div className="mb-10 text-center">
          <div className="font-mono text-[10.5px] font-semibold tracking-[0.24em] text-teal-300/70">
            [05] DEPTH // 4000m ABYSSAL TERMINAL
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[0.06em] text-white sm:text-4xl">
            {t.vaultHeading}
          </h2>
          <p className="mt-2 font-mono text-[11px] tracking-[0.16em] text-[#9ac6d4]/75">
            {t.vaultSub}
          </p>
        </div>

        <div className="mx-auto grid w-full max-w-[1080px] grid-cols-1 items-stretch gap-7 lg:grid-cols-12">
          {/* LEFT: Pressurized Glass Vault Hatch displaying verified clawback pool */}
          <div className="vitreous-vault-hatch relative flex flex-col items-center justify-center rounded-2xl p-8 text-center lg:col-span-5">
            {/* Corner Hydraulic Hatch Rivets */}
            <span className="absolute left-4 top-4 h-2 w-2 rounded-full border border-teal-200/45 bg-teal-300/20" />
            <span className="absolute right-4 top-4 h-2 w-2 rounded-full border border-teal-200/45 bg-teal-300/20" />
            <span className="absolute bottom-4 left-4 h-2 w-2 rounded-full border border-teal-200/45 bg-teal-300/20" />
            <span className="absolute bottom-4 right-4 h-2 w-2 rounded-full border border-teal-200/45 bg-teal-300/20" />

            <div className="font-mono text-[10px] tracking-[0.22em] text-teal-200/70">
              {t.returnedToDaoLabel}
            </div>
            <div className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {rpcStatus === "offline" || rpcStatus === "syncing" ? "—" : formatGenTotal(eligibleTotal)}
            </div>
            <div className="mt-3 font-mono text-[11px] tracking-[0.16em] text-[#a4ccd8]/80">
              DECISIONS RECORDED: {stats.clawbacks_executed} · AUDITS: {stats.total_audits}
            </div>

            <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-full border border-teal-300/40 bg-teal-400/15 text-teal-200 shadow-[0_0_24px_rgba(45,212,191,0.28)]">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div className="mt-6 font-mono text-[10px] text-[#8ab6c4]/65">
              {t.gaslessHint}
            </div>
          </div>

          {/* RIGHT: Decompression Enlistment Hatch Form */}
          <form
            onSubmit={handleEnlistSubmit}
            className="vitreous-vault-hatch flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-7"
          >
            <div>
              <div className="border-b border-white/10 pb-3 font-mono text-[11px] font-bold tracking-[0.18em] text-teal-200">
                {t.enlistTitle}
              </div>

              {isSandboxMode && (
                <div className="mt-3 border border-teal-300/25 bg-teal-400/[0.07] px-3 py-2 font-mono text-[10px] leading-relaxed text-teal-100/90">
                  {t.sandboxVaultNotice}
                </div>
              )}

              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#9cc6d4]/75">
                      {t.fieldName}
                    </label>
                    <input
                      type="text"
                      maxLength={48}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. PRISM_STAKING"
                      className="w-full rounded-lg border border-white/15 bg-[#041018]/75 px-3 py-2 font-mono text-xs text-white outline-none placeholder:text-slate-600 focus:border-teal-300/70"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#9cc6d4]/75">
                      {t.fieldEscrow}
                    </label>
                    <input
                      type="text"
                      value={escrowAmount}
                      onChange={(e) => setEscrowAmount(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#041018]/75 px-3 py-2 font-mono text-xs text-teal-200 outline-none focus:border-teal-300/70"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#9cc6d4]/75">
                    {t.fieldRepoUrl}
                  </label>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#041018]/75 px-3 py-2 font-mono text-[11px] text-white outline-none focus:border-teal-300/70"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#9cc6d4]/75">
                      {t.fieldDocsUrl}
                    </label>
                    <input
                      type="url"
                      value={docsUrl}
                      onChange={(e) => setDocsUrl(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#041018]/75 px-3 py-2 font-mono text-[11px] text-white outline-none focus:border-teal-300/70"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#9cc6d4]/75">
                      {t.fieldRecipient}
                    </label>
                    <input
                      type="text"
                      value={daoRecipient}
                      onChange={(e) => setDaoRecipient(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#041018]/75 px-3 py-2 font-mono text-[11px] text-white outline-none focus:border-teal-300/70"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[9.5px] tracking-[0.14em] text-[#9cc6d4]/75">
                    {t.fieldScope}
                  </label>
                  <textarea
                    rows={2}
                    value={grantScope}
                    onChange={(e) => setGrantScope(e.target.value)}
                    placeholder="Describe the grant and maintenance scope."
                    className="w-full resize-none rounded-lg border border-white/15 bg-[#041018]/75 px-3 py-2 font-mono text-xs text-white outline-none placeholder:text-slate-600 focus:border-teal-300/70"
                  />
                </div>

                {(formError ||
                  (txFeedback.action === "register" &&
                    txFeedback.phase === "FAILED" &&
                    txFeedback.error)) && (
                  <div className="flex items-start gap-2 rounded-lg border border-rose-400/45 bg-rose-950/50 px-3 py-2 font-mono text-[10.5px] text-rose-200">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{formError || txFeedback.error}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5">
              {isConnected || isSandboxMode ? (
                <button
                  type="submit"
                  disabled={registerBusy}
                  className="vitreous-membrane-switch flex w-full items-center justify-center gap-2 rounded-xl py-3 font-mono text-xs font-bold tracking-[0.14em] text-[#071f28] transition hover:scale-[1.01] disabled:opacity-55"
                >
                  {registerBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
                      <span>{t.deployingGuardianBtn}</span>
                    </>
                  ) : (
                    <span>{t.deployGuardianBtn}</span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAirlock}
                  className="vitreous-membrane-switch flex w-full items-center justify-center gap-2 rounded-xl py-3 font-mono text-xs font-bold tracking-[0.14em] text-[#071f28]"
                >
                  <Fingerprint className="h-4 w-4 text-teal-700" />
                  <span>{t.airlockSealed}</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
};
