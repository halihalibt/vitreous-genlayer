import React from "react";
import {
  AlertTriangle,
  Check,
  Fingerprint,
  Loader2,
  Shield,
  Wallet,
  X,
} from "lucide-react";
import { formatShortAddress, VITREOUS_NETWORK } from "../../config/vitreous";
import type { VitreousDict } from "../../i18n/dictionary";
import type { DiscoveredWallet } from "../../hooks/useMultiWallet";

interface BiometricAirlockModalProps {
  open: boolean;
  scrollProgress: number;
  t: VitreousDict;
  wallets: DiscoveredWallet[];
  activeWallet: DiscoveredWallet | null;
  account: string | null;
  isCorrectNetwork: boolean;
  connecting: boolean;
  walletError: string | null;
  onClose: () => void;
  onConnect: (wallet: DiscoveredWallet) => Promise<boolean>;
  onDisconnect: () => void;
  onSwitchNetwork: () => Promise<boolean>;
}

/**
 * Pressurized side-wall glass decompression chamber for EIP-6963 biometric wallet access.
 * Slides cleanly out of the abyssal shaft wall instead of using a generic Web3 modal.
 */
export const BiometricAirlockModal: React.FC<BiometricAirlockModalProps> = ({
  open,
  scrollProgress,
  t,
  wallets,
  activeWallet,
  account,
  isCorrectNetwork,
  connecting,
  walletError,
  onClose,
  onConnect,
  onDisconnect,
  onSwitchNetwork,
}) => {
  if (!open) return null;

  const isSurfaceLight = scrollProgress < 0.32;

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex justify-end transition-colors ${
        isSurfaceLight
          ? "bg-[#0d222c]/25 backdrop-blur-[6px]"
          : "bg-[#020a10]/65 backdrop-blur-[6px]"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative flex h-full w-[380px] max-w-[92vw] flex-col border-l p-6 shadow-[-28px_0_72px_rgba(3,18,26,0.45)] backdrop-blur-2xl ${
          isSurfaceLight
            ? "border-[#143a48]/20 bg-[#f1f8fa]/92 text-[#0e2632]"
            : "border-[#9adce8]/25 bg-[#0a1c28]/92 text-[#dcf2f7]"
        }`}
      >
        {/* Airlock Pressurization Header */}
        <div
          className={`flex items-start justify-between border-b pb-4 ${
            isSurfaceLight ? "border-[#143a48]/12" : "border-white/10"
          }`}
        >
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10.5px] font-bold tracking-[0.2em] text-teal-500">
              <Fingerprint className="h-4 w-4" />
              <span>{t.airlockChamberTitle}</span>
            </div>
            <p
              className={`mt-1 font-mono text-[10.5px] ${
                isSurfaceLight ? "text-[#143a48]/60" : "text-[#a6d2de]/65"
              }`}
            >
              {t.airlockChamberSub}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`border p-1.5 transition ${
              isSurfaceLight
                ? "border-[#143a48]/15 text-[#143a48]/60 hover:border-teal-600 hover:text-[#0d222c]"
                : "border-white/15 text-slate-400 hover:border-teal-300/60 hover:text-white"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Active Operator Seal */}
        {account && activeWallet && (
          <div
            className={`mt-4 border p-4 ${
              isSurfaceLight
                ? "border-teal-600/30 bg-teal-500/[0.08]"
                : "border-teal-300/30 bg-teal-400/[0.08]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {activeWallet.info.icon ? (
                  <img
                    src={activeWallet.info.icon}
                    alt={activeWallet.info.name}
                    className="h-6 w-6 rounded-sm"
                  />
                ) : (
                  <Wallet className="h-5 w-5 text-teal-500" />
                )}
                <div>
                  <div className="text-xs font-semibold">
                    {activeWallet.info.name}
                  </div>
                  <div className="font-mono text-[11px] opacity-80">
                    {formatShortAddress(account)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onDisconnect}
                className="border border-current/20 px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-wider opacity-75 transition hover:border-rose-400 hover:text-rose-400 hover:opacity-100"
              >
                {t.disconnect}
              </button>
            </div>

            {!isCorrectNetwork && (
              <button
                type="button"
                onClick={() => void onSwitchNetwork()}
                className="mt-3 flex w-full items-center justify-center gap-1.5 border border-amber-500/50 bg-amber-500/15 py-2 font-mono text-[10.5px] font-semibold text-amber-500 transition hover:bg-amber-500/25"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>{t.switchStudioNet}</span>
              </button>
            )}
          </div>
        )}

        {/* Discovered EIP-6963 Biometric Keys */}
        <div className="vitreous-scroll mt-5 flex-1 space-y-2.5 overflow-y-auto">
          <div className="font-mono text-[10px] font-semibold tracking-[0.18em] opacity-55">
            {t.detectedWallets} [{wallets.length}]
          </div>

          {wallets.length === 0 ? (
            <div
              className={`border p-4 text-xs leading-relaxed ${
                isSurfaceLight
                  ? "border-[#143a48]/15 bg-white/50 text-[#143a48]/75"
                  : "border-white/10 bg-white/[0.03] text-slate-400"
              }`}
            >
              {t.noWalletMsg}
            </div>
          ) : (
            wallets.map((w) => {
              const isActive =
                activeWallet?.info.rdns === w.info.rdns && Boolean(account);
              return (
                <button
                  key={w.info.uuid}
                  type="button"
                  disabled={connecting}
                  onClick={async () => {
                    const ok = await onConnect(w);
                    if (ok) onClose();
                  }}
                  className={`flex w-full items-center justify-between border px-3.5 py-3 text-left transition disabled:opacity-50 ${
                    isSurfaceLight
                      ? "border-[#143a48]/15 bg-white/65 hover:border-teal-600/50 hover:bg-white"
                      : "border-white/12 bg-white/[0.04] hover:border-teal-300/50 hover:bg-teal-400/[0.08]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {w.info.icon ? (
                      <img
                        src={w.info.icon}
                        alt={w.info.name}
                        className="h-7 w-7 rounded-sm"
                      />
                    ) : (
                      <div className="flex h-7 w-7 items-center justify-center border border-teal-400/40 bg-teal-400/10 text-teal-500">
                        <Wallet className="h-4 w-4" />
                      </div>
                    )}
                    <div>
                      <div className="text-xs font-semibold">{w.info.name}</div>
                      <div className="font-mono text-[9.5px] opacity-55">
                        CHAIN {VITREOUS_NETWORK.chainId} // EIP-6963
                      </div>
                    </div>
                  </div>

                  {isActive ? (
                    <Check className="h-4 w-4 text-teal-500" />
                  ) : connecting ? (
                    <Loader2 className="h-4 w-4 animate-spin text-teal-400" />
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        {walletError && (
          <div className="mt-3 border border-rose-500/45 bg-rose-500/10 px-3 py-2 font-mono text-[10.5px] text-rose-400">
            {walletError}
          </div>
        )}

        <div
          className={`mt-4 flex items-center gap-2 border-t pt-3 font-mono text-[10px] opacity-65 ${
            isSurfaceLight ? "border-[#143a48]/12" : "border-white/10"
          }`}
        >
          <Shield className="h-3.5 w-3.5 text-teal-500" />
          <span>{t.gaslessHint}</span>
        </div>
      </div>
    </div>
  );
};
