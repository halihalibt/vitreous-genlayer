import React, { useRef, useState } from "react";
import { ArrowRight, Check, Loader2, Lock } from "lucide-react";

interface SlideToClawbackLatchProps {
  executed: boolean;
  busy: boolean;
  disabled: boolean;
  needsWallet: boolean;
  promptLabel: string;
  confirmedLabel: string;
  executingLabel: string;
  connectLabel: string;
  onTriggerClawback: () => void;
  onOpenAirlock: () => void;
}

/**
 * Physical frosted-glass anti-misfire quarantine latch for Act 04 (3100m).
 * Users physically drag the glass bolt across the rail to snap the necrotic seal
 * and trigger on-chain DAO treasury clawback.
 */
export const SlideToClawbackLatch: React.FC<SlideToClawbackLatchProps> = ({
  executed,
  busy,
  disabled,
  needsWallet,
  promptLabel,
  confirmedLabel,
  executingLabel,
  connectLabel,
  onTriggerClawback,
  onOpenAirlock,
}) => {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [ratio, setRatio] = useState(0);

  const computeRatioFromClientX = (clientX: number): number => {
    const rail = railRef.current;
    if (!rail) return 0;
    const rect = rail.getBoundingClientRect();
    const thumbW = 58;
    const usable = Math.max(1, rect.width - thumbW - 8);
    const localX = clientX - rect.left - thumbW * 0.5 - 4;
    return Math.max(0, Math.min(1, localX / usable));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (executed || busy || disabled) return;
    if (needsWallet) {
      onOpenAirlock();
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setRatio(computeRatioFromClientX(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || executed || busy) return;
    setRatio(computeRatioFromClientX(e.clientX));
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (ratio >= 0.82) {
      setRatio(1);
      onTriggerClawback();
    } else {
      setRatio(0);
    }
  };

  const effectiveRatio = executed ? 1 : busy ? 1 : ratio;

  return (
    <div
      ref={railRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="slider"
      aria-label={promptLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(effectiveRatio * 100)}
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !executed && !busy && !disabled) {
          e.preventDefault();
          if (needsWallet) onOpenAirlock();
          else onTriggerClawback();
        }
      }}
      className={`relative flex h-14 w-full select-none items-center overflow-hidden rounded-lg border px-1.5 transition ${
        executed
          ? "cursor-default border-teal-400/55 bg-teal-950/55"
          : needsWallet
            ? "cursor-pointer border-amber-300/40 bg-[#0d1c27]/85 hover:border-amber-300/70"
            : disabled
              ? "cursor-not-allowed border-white/10 bg-[#0b1620]/60 opacity-50"
              : "cursor-grab border-rose-400/45 bg-[#0e1b26]/90 active:cursor-grabbing"
      }`}
    >
      {/* Dynamic liquid fill sweeping behind the glass bolt */}
      <div
        style={{ width: `${Math.max(0, effectiveRatio * 100)}%` }}
        className={`pointer-events-none absolute bottom-0 left-0 top-0 transition-[width] ${
          dragging ? "duration-0" : "duration-300"
        } ${
          executed
            ? "bg-gradient-to-r from-teal-500/35 to-teal-300/20"
            : "bg-gradient-to-r from-rose-600/40 via-rose-500/25 to-rose-400/15"
        }`}
      />

      {/* Centered etched clinical prompt */}
      <div className="pointer-events-none relative z-10 flex w-full items-center justify-center pl-14 pr-4 font-mono text-[10.5px] font-semibold tracking-[0.14em]">
        {executed ? (
          <span className="inline-flex items-center gap-2 text-teal-200">
            <Check className="h-3.5 w-3.5 text-teal-300" />
            <span>{confirmedLabel}</span>
          </span>
        ) : busy ? (
          <span className="inline-flex items-center gap-2 text-rose-200">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-rose-300" />
            <span>{executingLabel}</span>
          </span>
        ) : needsWallet ? (
          <span className="inline-flex items-center gap-2 text-amber-200">
            <Lock className="h-3.5 w-3.5" />
            <span>{connectLabel}</span>
          </span>
        ) : (
          <span className="text-slate-200/85">{promptLabel}</span>
        )}
      </div>

      {/* Physical Sliding Frosted-Glass Bolt */}
      <div
        style={{
          left: `calc(5px + ${effectiveRatio} * (100% - 68px))`,
        }}
        className={`pointer-events-none absolute top-1.5 z-20 flex h-11 w-[58px] items-center justify-center rounded-md border shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-[left] ${
          dragging ? "duration-0" : "duration-300"
        } ${
          executed
            ? "border-teal-200/80 bg-gradient-to-b from-teal-200/95 to-teal-400/85 text-[#062426]"
            : "border-white/75 bg-gradient-to-b from-[#eef7fa]/95 to-[#b8d4dc]/88 text-[#0d222e]"
        }`}
      >
        {executed ? (
          <Check className="h-5 w-5" />
        ) : busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ArrowRight className="h-5 w-5" />
        )}
      </div>
    </div>
  );
};
