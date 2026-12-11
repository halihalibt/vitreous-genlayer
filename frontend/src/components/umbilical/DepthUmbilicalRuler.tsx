import React from "react";
import { Fingerprint, RefreshCw, Volume2, VolumeX } from "lucide-react";
import { DEPTH_ACTS, formatShortAddress } from "../../config/vitreous";
import type { Locale, VitreousDict } from "../../i18n/dictionary";

interface DepthUmbilicalRulerProps {
  scrollProgress: number; // 0..1
  activeActIdx: number;
  rpcStatus: "syncing" | "live" | "sandbox" | "offline";
  account: string | null;
  isCorrectNetwork: boolean;
  audioEnabled: boolean;
  locale: Locale;
  t: VitreousDict;
  onJumpToAct: (actId: string) => void;
  onOpenAirlock: () => void;
  onToggleAudio: () => void;
  onToggleLocale: () => void;
  onRefreshChain: () => void;
}

/**
 * Diegetic right-edge physical depth umbilical ruler (0m -> 4000m).
 * Replaces all conventional top navbars and floating wallet buttons by welding
 * depth telemetry, biometric wallet airlock, hydrophone audio, and EN/ZH switches
 * directly into the abyssal shaft's vertical calibration gauge.
 */
export const DepthUmbilicalRuler: React.FC<DepthUmbilicalRulerProps> = ({
  scrollProgress,
  activeActIdx,
  rpcStatus,
  account,
  isCorrectNetwork,
  audioEnabled,
  locale,
  t,
  onJumpToAct,
  onOpenAirlock,
  onToggleAudio,
  onToggleLocale,
  onRefreshChain,
}) => {
  const depthMeters = Math.round(scrollProgress * 4000);
  // Automatically shift ruler ink from dark clinical ink (0m-1100m light surface) to luminous cryo-cyan (deep zones)
  const isLightZone = scrollProgress < 0.33;

  const railText = isLightZone ? "text-[#14303c]" : "text-[#d2eef4]";
  const railMuted = isLightZone ? "text-[#14303c]/55" : "text-[#a8d4de]/55";
  const railLine = isLightZone ? "bg-[#14303c]/25" : "bg-[#b8e6f0]/25";
  const chipGlass = isLightZone
    ? "border-[#14303c]/20 bg-white/60 text-[#102a36] hover:bg-white/85"
    : "border-[#a8e0ec]/25 bg-[#0a1d28]/70 text-[#d8f3f8] hover:border-[#68e8d8]/60";

  const minorTicks = Array.from({ length: 36 }, (_, i) => i);

  return (
    <aside
      aria-label="Abyssal Depth Umbilical"
      className="pointer-events-none fixed bottom-0 right-0 top-0 z-40 flex w-14 flex-col items-end justify-between py-5 pr-2.5 sm:w-20 sm:pr-4"
    >
      {/* Top Optical Umbilical Micro-Controls (welded onto the ruler shaft, zero navbar chrome) */}
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={onOpenAirlock}
          title={account ? `${t.airlockOpen} (${account})` : t.airlockSealed}
          className={`flex items-center gap-1.5 border px-2 py-1.5 font-mono text-[9.5px] font-semibold tracking-wider backdrop-blur-md transition ${chipGlass}`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              account
                ? isCorrectNetwork
                  ? "bg-teal-400 shadow-[0_0_8px_#2dd4bf]"
                  : "bg-amber-400"
                : rpcStatus === "live"
                  ? "bg-teal-400/80"
                  : "bg-amber-400/85"
            }`}
          />
          <Fingerprint className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">
            {account ? formatShortAddress(account) : "KEY"}
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleLocale}
            className={`border px-1.5 py-1 font-mono text-[9px] font-semibold tracking-wider backdrop-blur-md transition ${chipGlass}`}
          >
            {locale === "en" ? "中文" : "EN"}
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            title={audioEnabled ? t.audioOn : t.audioOff}
            className={`border p-1 backdrop-blur-md transition ${chipGlass}`}
          >
            {audioEnabled ? (
              <Volume2 className="h-3 w-3 text-teal-400" />
            ) : (
              <VolumeX className="h-3 w-3 opacity-65" />
            )}
          </button>

          {rpcStatus !== "sandbox" && (
            <button
              type="button"
              onClick={onRefreshChain}
              title="Sync StudioNet"
              className={`border p-1 backdrop-blur-md transition ${chipGlass}`}
            >
              <RefreshCw
                className={`h-3 w-3 ${rpcStatus === "syncing" ? "animate-spin" : ""}`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Center Continuous 0m -> 4000m Millimeter Depth Gauge */}
      <div className="pointer-events-auto relative my-4 flex flex-1 flex-col items-end justify-between py-2">
        {/* Continuous vertical steel wire */}
        <div
          className={`pointer-events-none absolute bottom-0 right-1 top-0 w-[1px] ${railLine}`}
        />

        {/* Minor millimeter calibration ticks */}
        <div className="pointer-events-none absolute bottom-1 right-1 top-1 flex flex-col justify-between">
          {minorTicks.map((idx) => (
            <span
              key={idx}
              className={`block h-[1px] ${railLine} ${
                idx % 4 === 0 ? "w-3.5" : "w-1.5"
              }`}
            />
          ))}
        </div>

        {/* Live Moving Depth Needle Indicator */}
        <div
          style={{ top: `${Math.max(2, Math.min(96, scrollProgress * 100))}%` }}
          className="pointer-events-none absolute right-0 z-20 flex -translate-y-1/2 items-center gap-1.5 transition-[top] duration-75"
        >
          <span
            className={`border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider backdrop-blur-md ${chipGlass}`}
          >
            {depthMeters}m
          </span>
          <span className="h-2 w-2 rounded-full bg-teal-400 shadow-[0_0_10px_#2dd4bf]" />
        </div>

        {/* 5 Clickable Depth Act Nodes ([01] .. [05]) */}
        {DEPTH_ACTS.map((act, idx) => {
          const isActive = idx === activeActIdx;
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => onJumpToAct(act.id)}
              className={`group relative z-10 flex items-center gap-1.5 pr-4 font-mono text-[9.5px] tracking-widest transition ${
                isActive
                  ? `${railText} font-bold`
                  : `${railMuted} hover:opacity-100`
              }`}
            >
              <span className="hidden opacity-0 transition group-hover:opacity-100 sm:inline">
                {locale === "zh" ? act.labelZh : act.labelEn}
              </span>
              <span>[{act.code}]</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Abyssal Terminal Marker */}
      <div
        className={`pointer-events-none font-mono text-[9px] tracking-[0.16em] ${railMuted}`}
      >
        4000m
      </div>
    </aside>
  );
};
