import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionHashVariant } from "genlayer-js/types";
import {
  IS_VITREOUS_LIVE,
  SANDBOX_SPECIMENS,
  VITREOUS_CONTRACT_ADDRESS,
  VITREOUS_NETWORK,
  type ProtocolSpecimen,
  type TxLifecyclePhase,
  type VaultStats,
  type VitalityStatus,
} from "../config/vitreous";
import type { AbyssPulseSignal } from "../components/abyss/AbyssBackdropCanvas";
import { vitreousAudio } from "../utils/vitreousAudio";
import type { EIP1193Provider } from "./useMultiWallet";

export interface RegisterProtocolPayload {
  name: string;
  repoUrl: string;
  docsUrl: string;
  escrowAmount: string;
  daoRecipient: string;
  grantScope: string;
}

export interface TxFeedbackState {
  phase: TxLifecyclePhase;
  action: "register" | "audit" | "clawback" | null;
  txHash: string | null;
  error: string | null;
  targetProtocolId: string | null;
}

interface UseVitreousChainParams {
  account: `0x${string}` | null;
  provider: EIP1193Provider | null;
  ensureStudioNet: () => Promise<boolean>;
}

function unwrapGenLayerValue(value: unknown): unknown {
  if (typeof value === "bigint") return Number(value);
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    value.forEach((v, k) => {
      obj[String(k)] = unwrapGenLayerValue(v);
    });
    return obj;
  }
  if (Array.isArray(value)) return value.map(unwrapGenLayerValue);
  if (value && typeof value === "object") {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      obj[k] = unwrapGenLayerValue(v);
    }
    return obj;
  }
  return value;
}

function toSafeStatus(raw: unknown): VitalityStatus {
  const s = String(raw ?? "PENDING").toUpperCase();
  if (s === "VITAL" || s === "DORMANT" || s === "NECROTIC" || s === "UNKNOWN") return s;
  return "PENDING";
}

function normalizeSpecimen(raw: unknown): ProtocolSpecimen {
  const rec = (unwrapGenLayerValue(raw) ?? {}) as Record<string, unknown>;
  return {
    protocol_id: String(rec.protocol_id ?? ""),
    name: String(rec.name ?? ""),
    repo_url: String(rec.repo_url ?? ""),
    docs_url: String(rec.docs_url ?? ""),
    escrow_amount: String(rec.escrow_amount ?? "0 GEN"),
    dao_recipient: String(rec.dao_recipient ?? ""),
    grant_scope: String(rec.grant_scope ?? ""),
    status: toSafeStatus(rec.status),
    motility_score: Number(rec.motility_score ?? 0),
    inactive_days: rec.inactive_days == null ? null : Number(rec.inactive_days),
    last_activity_at: String(rec.last_activity_at ?? ""),
    activity_source: String(rec.activity_source ?? ""),
    clawback_bps: Number(rec.clawback_bps ?? 0),
    clawback_executed: Boolean(rec.clawback_executed),
    soft_rug_signal: String(rec.soft_rug_signal ?? ""),
    autopsy_summary: rec.status === "PENDING" ? "Awaiting the first GitHub activity review." : String(rec.autopsy_summary ?? ""),
    source_excerpt: String(rec.source_excerpt ?? ""),
    source_status: String(rec.source_status ?? "PENDING"),
    submitter: String(rec.submitter ?? ""),
    last_auditor: String(rec.last_auditor ?? ""),
    audit_runs: Number(rec.audit_runs ?? 0),
  };
}

function computeStatsFromList(list: ProtocolSpecimen[]): VaultStats {
  return {
    total_protocols: list.length,
    total_audits: list.reduce((sum, p) => sum + p.audit_runs, 0),
    vital_count: list.filter((p) => p.status === "VITAL").length,
    dormant_count: list.filter((p) => p.status === "DORMANT").length,
    necrotic_count: list.filter((p) => p.status === "NECROTIC").length,
    pending_count: list.filter((p) => p.status === "PENDING").length,
    clawbacks_executed: list.filter((p) => p.clawback_executed).length,
  };
}

function normalizeStats(raw: unknown, list: ProtocolSpecimen[]): VaultStats {
  const rec = (unwrapGenLayerValue(raw) ?? {}) as Record<string, unknown>;
  if (typeof rec.total_protocols === "number") {
    return {
      total_protocols: Number(rec.total_protocols ?? 0),
      total_audits: Number(rec.total_audits ?? 0),
      vital_count: Number(rec.vital_count ?? 0),
      dormant_count: Number(rec.dormant_count ?? 0),
      necrotic_count: Number(rec.necrotic_count ?? 0),
      pending_count: Number(rec.pending_count ?? 0),
      clawbacks_executed: Number(rec.clawbacks_executed ?? 0),
    };
  }
  return computeStatsFromList(list);
}

function inspectReceiptExecution(receipt: unknown): {
  succeeded: boolean;
  reason?: string;
  returned?: unknown;
} {
  const rec = (unwrapGenLayerValue(receipt) ?? {}) as Record<string, unknown>;
  const consensus = rec.consensus_data as Record<string, unknown> | undefined;
  const rawLeader = consensus?.leader_receipt;
  const leader = (Array.isArray(rawLeader) ? rawLeader[0] : rawLeader) as Record<string, unknown> | undefined;
  const payload = (leader?.result as { payload?: { readable?: string } } | undefined)?.payload;
  let returned: unknown;
  if (payload?.readable) {
    try {
      returned = JSON.parse(payload.readable);
    } catch {
      returned = payload.readable;
    }
  }

  const execResult = String(
    leader?.execution_result ?? rec.execution_result ?? ""
  ).toUpperCase();
  const resultName = String(rec.result_name ?? "").toUpperCase();

  if (execResult === "ERROR" || execResult === "FAILED" || execResult === "REVERTED") {
    const detail =
      String(leader?.error ?? leader?.stderr ?? returned ?? rec.error ?? "").trim() ||
      "Contract execution reverted during GenVM consensus.";
    return { succeeded: false, reason: detail };
  }

  if (
    resultName &&
    (resultName.includes("DISAGREE") || resultName.includes("UNDETERMINED"))
  ) {
    return {
      succeeded: false,
      reason: `Validators did not reach consensus (${resultName}).`,
    };
  }

  return execResult === "SUCCESS" || rec.txExecutionResultName === "FINISHED_WITH_RETURN"
    ? { succeeded: true, returned }
    : { succeeded: false, reason: "StudioNet returned no successful execution result." };
}

function formatReadableError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "Unknown error");
  const match = raw.match(/(EXPECTED|EXTERNAL|TRANSIENT|LLM_ERROR):\s*([^\n}]+)/);
  if (match) return `${match[1]}: ${match[2].trim()}`;
  return raw.length > 220 ? `${raw.slice(0, 220)}...` : raw;
}

export function useVitreousChain({
  account,
  provider,
  ensureStudioNet,
}: UseVitreousChainParams) {
  const [specimens, setSpecimens] = useState<ProtocolSpecimen[]>(
    IS_VITREOUS_LIVE ? [] : SANDBOX_SPECIMENS
  );
  const [stats, setStats] = useState<VaultStats>(
    IS_VITREOUS_LIVE
      ? {
          total_protocols: 0,
          total_audits: 0,
          vital_count: 0,
          dormant_count: 0,
          necrotic_count: 0,
          pending_count: 0,
          clawbacks_executed: 0,
        }
      : computeStatsFromList(SANDBOX_SPECIMENS)
  );
  const [rpcStatus, setRpcStatus] = useState<
    "syncing" | "live" | "sandbox" | "offline"
  >(IS_VITREOUS_LIVE ? "syncing" : "sandbox");

  const [auditingId, setAuditingId] = useState<string | null>(null);
  const [clawbackBusyId, setClawbackBusyId] = useState<string | null>(null);
  const [pulseSignal, setPulseSignal] = useState<AbyssPulseSignal | null>(null);
  const [txFeedback, setTxFeedback] = useState<TxFeedbackState>({
    phase: "IDLE",
    action: null,
    txHash: null,
    error: null,
    targetProtocolId: null,
  });

  const pulseSeqRef = useRef<number>(1);
  const stageTimerRef = useRef<number | null>(null);

  const emitPulse = useCallback((kind: AbyssPulseSignal["kind"]) => {
    pulseSeqRef.current += 1;
    setPulseSignal({ kind, seq: pulseSeqRef.current });
  }, []);

  const clearStageTimer = useCallback(() => {
    if (stageTimerRef.current !== null) {
      window.clearInterval(stageTimerRef.current);
      stageTimerRef.current = null;
    }
  }, []);

  const createReadOnlyClient = useCallback(() => {
    return createClient({
      chain: studionet,
      endpoint: VITREOUS_NETWORK.rpcUrl,
    });
  }, []);

  const createWriteClient = useCallback(async () => {
    if (!account || !provider) {
      throw new Error("Unseal the biometric airlock wallet before broadcasting.");
    }
    const client = createClient({
      chain: studionet,
      endpoint: VITREOUS_NETWORK.rpcUrl,
      account,
      ...({ provider } as Record<string, unknown>),
    });
    const initFn = (
      client as unknown as { initializeConsensusSmartContract?: () => Promise<void> }
    ).initializeConsensusSmartContract;
    if (typeof initFn === "function") {
      try {
        await initFn.call(client);
      } catch {
        // Proceed if already initialized
      }
    }
    return client;
  }, [account, provider]);

  const writeWithFees = useCallback(async (
    client: ReturnType<typeof createClient>,
    call: Parameters<ReturnType<typeof createClient>["writeContract"]>[0],
  ) => {
    const { distribution, feeValue } = await client.estimateTransactionFees();
    return client.writeContract({ ...call, fees: { distribution, feeValue } });
  }, []);

  const refreshLiveSpecimens = useCallback(async (): Promise<ProtocolSpecimen[]> => {
    setRpcStatus((prev) => (prev === "live" ? "live" : "syncing"));
    try {
      const client = createReadOnlyClient();
      const [rawList, rawStats] = await Promise.all([
        client.readContract({
          address: VITREOUS_CONTRACT_ADDRESS,
          functionName: "list_protocols",
          transactionHashVariant: TransactionHashVariant.LATEST_FINAL,
          args: [],
        }),
        client.readContract({
          address: VITREOUS_CONTRACT_ADDRESS,
          functionName: "get_vault_stats",
          transactionHashVariant: TransactionHashVariant.LATEST_FINAL,
          args: [],
        }),
      ]);

      const listRaw = Array.isArray(rawList) ? rawList : [];
      const normalized = listRaw.map(normalizeSpecimen);
      setSpecimens(normalized);
      setStats(normalizeStats(rawStats, normalized));
      setRpcStatus("live");
      return normalized;
    } catch {
      setRpcStatus("offline");
      return [];
    }
  }, [createReadOnlyClient]);

  const refreshSpecimens = IS_VITREOUS_LIVE ? refreshLiveSpecimens : async () => specimens;

  useEffect(() => {
    if (!IS_VITREOUS_LIVE) return;
    void refreshLiveSpecimens();
    const poll = window.setInterval(() => {
      void refreshLiveSpecimens();
    }, 30000);
    return () => {
      window.clearInterval(poll);
      clearStageTimer();
    };
  }, [refreshLiveSpecimens, clearStageTimer]);

  const registerProtocol = useCallback(
    async (payload: RegisterProtocolPayload): Promise<string | null> => {
      if (!IS_VITREOUS_LIVE) {
        const nextNum = specimens.length + 1;
        const newId = `VTR-${String(nextNum).padStart(2, "0")}`;
        const formattedEscrow = payload.escrowAmount.toUpperCase().includes("GEN")
          ? payload.escrowAmount.trim()
          : `${payload.escrowAmount.trim()} GEN`;

        const item: ProtocolSpecimen = {
          protocol_id: newId,
          name: payload.name.trim().toUpperCase().replace(/\s+/g, "_"),
          repo_url: payload.repoUrl.trim(),
          docs_url: payload.docsUrl.trim(),
          escrow_amount: formattedEscrow,
          dao_recipient: payload.daoRecipient.trim(),
          grant_scope: payload.grantScope.trim(),
          status: "PENDING",
          motility_score: 50,
          inactive_days: null,
          clawback_bps: 0,
          clawback_executed: false,
          soft_rug_signal: "",
          autopsy_summary:
            "Specimen sealed in abyssal observation jar. Descend to 2000m Dissection Bench to trigger live GenVM Pulse Audit.",
          source_excerpt: `Queued gl.nondet.web.render capture -> ${payload.repoUrl.trim()}`,
          source_status: "PENDING",
          submitter: account ?? "",
          last_auditor: "",
          audit_runs: 0,
        };
        const nextList = [...specimens, item];
        setSpecimens(nextList);
        setStats(computeStatsFromList(nextList));
        emitPulse("sonar");
        vitreousAudio.playSonarPing(2);
        setTxFeedback({
          phase: "FINALIZED",
          action: "register",
          txHash: null,
          error: null,
          targetProtocolId: newId,
        });
        return newId;
      }

      setTxFeedback({
        phase: "SWITCHING_NETWORK",
        action: "register",
        txHash: null,
        error: null,
        targetProtocolId: null,
      });

      const okNet = await ensureStudioNet();
      if (!okNet) {
        setTxFeedback({
          phase: "FAILED",
          action: "register",
          txHash: null,
          error: "Biometric airlock wallet must be on GenLayer StudioNet (61999).",
          targetProtocolId: null,
        });
        return null;
      }

      try {
        const client = await createWriteClient();
        setTxFeedback({
          phase: "AWAITING_SIGNATURE",
          action: "register",
          txHash: null,
          error: null,
          targetProtocolId: null,
        });

        const txHash = await writeWithFees(client, {
          address: VITREOUS_CONTRACT_ADDRESS,
          functionName: "register_protocol",
          args: [
            payload.name.trim(),
            payload.repoUrl.trim(),
            payload.docsUrl.trim(),
            payload.escrowAmount.trim(),
            payload.daoRecipient.trim(),
            payload.grantScope.trim(),
          ],
          value: BigInt(0),
        });

        setTxFeedback({
          phase: "SUBMITTED",
          action: "register",
          txHash: String(txHash),
          error: null,
          targetProtocolId: null,
        });

        const receipt = await client.waitForTransactionReceipt({
          hash: txHash,
          waitUntil: "finalized",
          fullTransaction: true,
          retries: 100,
          interval: 2500,
        });

        const check = inspectReceiptExecution(receipt);
        if (!check.succeeded) {
          throw new Error(check.reason || "register_protocol reverted on-chain.");
        }

        const updated = await refreshSpecimens();
        const newestId = typeof check.returned === "string"
          ? updated.find((item) => item.protocol_id === check.returned)?.protocol_id ?? null
          : null;

        setTxFeedback({
          phase: "FINALIZED",
          action: "register",
          txHash: String(txHash),
          error: newestId ? null : "Transaction finalized successfully. Registration readback was not verified.",
          targetProtocolId: newestId,
        });
        emitPulse("sonar");
        vitreousAudio.playSonarPing(3);
        return newestId;
      } catch (err: unknown) {
        setTxFeedback((prev) => ({
          phase: "FAILED",
          action: "register",
          txHash: prev.txHash,
          error: formatReadableError(err),
          targetProtocolId: null,
        }));
        return null;
      }
    },
    [specimens, account, emitPulse, ensureStudioNet, createWriteClient, refreshSpecimens, writeWithFees]
  );

  const auditProtocol = useCallback(
    async (protocolId: string): Promise<ProtocolSpecimen | null> => {
      clearStageTimer();

      if (!IS_VITREOUS_LIVE) {
        const existing = specimens.find((p) => p.protocol_id === protocolId);
        if (!existing) return null;

        setAuditingId(protocolId);
        emitPulse("sonar");
        vitreousAudio.playSonarPing(0);
        setTxFeedback({
          phase: "PROBING_WEB",
          action: "audit",
          txHash: null,
          error: null,
          targetProtocolId: protocolId,
        });

        let tickCount = 0;
        await new Promise<void>((resolve) => {
          stageTimerRef.current = window.setInterval(() => {
            tickCount += 1;
            vitreousAudio.playSonarPing(tickCount);
            if (tickCount === 2) {
              setTxFeedback({
                phase: "SYNAPSE_CONSENSUS",
                action: "audit",
                txHash: null,
                error: null,
                targetProtocolId: protocolId,
              });
            }
            if (tickCount >= 4) {
              clearStageTimer();
              resolve();
            }
          }, 560);
        });

        const updated: ProtocolSpecimen = {
          ...existing,
          status: existing.status === "PENDING" ? "UNKNOWN" : existing.status,
          source_status: "SIMULATED",
          autopsy_summary: "Local simulation. No repository was queried or funds moved.",
          last_auditor: "",
          audit_runs: existing.audit_runs + 1,
        };

        const nextList = specimens.map((p) =>
          p.protocol_id === protocolId ? updated : p
        );
        setSpecimens(nextList);
        setStats(computeStatsFromList(nextList));
        emitPulse(updated.status === "NECROTIC" ? "necrotic" : "vital");
        vitreousAudio.playVerdict(updated.status);

        setTxFeedback({
          phase: "FINALIZED",
          action: "audit",
          txHash: null,
          error: null,
          targetProtocolId: protocolId,
        });

        window.setTimeout(() => {
          setAuditingId(null);
        }, 850);

        return updated;
      }

      // Live StudioNet On-Chain Audit
      setTxFeedback({
        phase: "SWITCHING_NETWORK",
        action: "audit",
        txHash: null,
        error: null,
        targetProtocolId: protocolId,
      });

      const okNet = await ensureStudioNet();
      if (!okNet) {
        setTxFeedback({
          phase: "FAILED",
          action: "audit",
          txHash: null,
          error: "Biometric airlock wallet must be on GenLayer StudioNet (61999).",
          targetProtocolId: protocolId,
        });
        return null;
      }

      try {
        const client = await createWriteClient();
        setTxFeedback({
          phase: "AWAITING_SIGNATURE",
          action: "audit",
          txHash: null,
          error: null,
          targetProtocolId: protocolId,
        });

        const txHash = await writeWithFees(client, {
          address: VITREOUS_CONTRACT_ADDRESS,
          functionName: "audit_protocol",
          args: [protocolId],
          value: BigInt(0),
        });

        setAuditingId(protocolId);
        emitPulse("sonar");
        vitreousAudio.playSonarPing(0);

        setTxFeedback({
          phase: "PROBING_WEB",
          action: "audit",
          txHash: String(txHash),
          error: null,
          targetProtocolId: protocolId,
        });

        let step = 0;
        stageTimerRef.current = window.setInterval(() => {
          step += 1;
          vitreousAudio.playSonarPing(step);
          if (step >= 2) {
            setTxFeedback((prev) =>
              prev.phase === "PROBING_WEB"
                ? { ...prev, phase: "SYNAPSE_CONSENSUS" }
                : prev
            );
          }
        }, 3200);

        const receipt = await client.waitForTransactionReceipt({
          hash: txHash,
          waitUntil: "finalized",
          fullTransaction: true,
          retries: 100,
          interval: 3000,
        });

        clearStageTimer();

        const check = inspectReceiptExecution(receipt);
        if (!check.succeeded) {
          throw new Error(check.reason || "audit_protocol reverted on-chain.");
        }

        const updatedList = await refreshSpecimens();
        const updatedRecord =
          updatedList.find((p) => p.protocol_id === protocolId && p.audit_runs >
            (specimens.find((before) => before.protocol_id === protocolId)?.audit_runs ?? 0)) ?? null;

        setTxFeedback({
          phase: "FINALIZED",
          action: "audit",
          txHash: String(txHash),
          error: updatedRecord ? null : "Transaction finalized successfully. Audit readback was not verified.",
          targetProtocolId: protocolId,
        });

        if (updatedRecord) {
          emitPulse(updatedRecord.status === "NECROTIC" ? "necrotic" : "vital");
          vitreousAudio.playVerdict(updatedRecord.status);
        }

        window.setTimeout(() => {
          setAuditingId(null);
        }, 1000);

        return updatedRecord;
      } catch (err: unknown) {
        clearStageTimer();
        setAuditingId(null);
        setTxFeedback((prev) => ({
          phase: "FAILED",
          action: "audit",
          txHash: prev.txHash,
          error: formatReadableError(err),
          targetProtocolId: protocolId,
        }));
        return null;
      }
    },
    [
      specimens,
      account,
      clearStageTimer,
      emitPulse,
      ensureStudioNet,
      createWriteClient,
      refreshSpecimens,
      writeWithFees,
    ]
  );

  const executeClawback = useCallback(
    async (protocolId: string): Promise<boolean> => {
      if (!IS_VITREOUS_LIVE) {
        setClawbackBusyId(protocolId);
        vitreousAudio.playClawbackSealBreak();
        await new Promise((r) => window.setTimeout(r, 700));
        const nextList = specimens.map((p) =>
          p.protocol_id === protocolId
            ? {
                ...p,
                clawback_executed: true,
                last_auditor:
                  account ?? "",
              }
            : p
        );
        setSpecimens(nextList);
        setStats(computeStatsFromList(nextList));
        emitPulse("clawback");
        setClawbackBusyId(null);
        setTxFeedback({
          phase: "FINALIZED",
          action: "clawback",
          txHash: null,
          error: null,
          targetProtocolId: protocolId,
        });
        return true;
      }

      setClawbackBusyId(protocolId);
      setTxFeedback({
        phase: "SWITCHING_NETWORK",
        action: "clawback",
        txHash: null,
        error: null,
        targetProtocolId: protocolId,
      });

      const okNet = await ensureStudioNet();
      if (!okNet) {
        setClawbackBusyId(null);
        setTxFeedback({
          phase: "FAILED",
          action: "clawback",
          txHash: null,
          error: "Biometric airlock wallet must be on GenLayer StudioNet (61999).",
          targetProtocolId: protocolId,
        });
        return false;
      }

      try {
        const client = await createWriteClient();
        setTxFeedback({
          phase: "AWAITING_SIGNATURE",
          action: "clawback",
          txHash: null,
          error: null,
          targetProtocolId: protocolId,
        });

        const txHash = await writeWithFees(client, {
          address: VITREOUS_CONTRACT_ADDRESS,
          functionName: "execute_clawback",
          args: [protocolId],
          value: BigInt(0),
        });

        setTxFeedback({
          phase: "SUBMITTED",
          action: "clawback",
          txHash: String(txHash),
          error: null,
          targetProtocolId: protocolId,
        });

        const receipt = await client.waitForTransactionReceipt({
          hash: txHash,
          waitUntil: "finalized",
          fullTransaction: true,
          retries: 100,
          interval: 2500,
        });

        const check = inspectReceiptExecution(receipt);
        if (!check.succeeded) {
          throw new Error(check.reason || "execute_clawback reverted on-chain.");
        }

        const readback = await refreshSpecimens();
        const recorded = readback.some((item) => item.protocol_id === protocolId && item.clawback_executed);
        if (recorded) {
          vitreousAudio.playClawbackSealBreak();
          emitPulse("clawback");
        }
        setTxFeedback({
          phase: "FINALIZED",
          action: "clawback",
          txHash: String(txHash),
          error: recorded ? null : "Transaction finalized successfully. Decision readback was not verified.",
          targetProtocolId: protocolId,
        });
        setClawbackBusyId(null);
        return recorded;
      } catch (err: unknown) {
        setClawbackBusyId(null);
        setTxFeedback((prev) => ({
          phase: "FAILED",
          action: "clawback",
          txHash: prev.txHash,
          error: formatReadableError(err),
          targetProtocolId: protocolId,
        }));
        return false;
      }
    },
    [specimens, account, emitPulse, ensureStudioNet, createWriteClient, refreshSpecimens, writeWithFees]
  );

  const resetTxFeedback = useCallback(() => {
    setTxFeedback({
      phase: "IDLE",
      action: null,
      txHash: null,
      error: null,
      targetProtocolId: null,
    });
  }, []);

  return {
    specimens,
    stats,
    rpcStatus,
    isSandboxMode: !IS_VITREOUS_LIVE,
    auditingId,
    clawbackBusyId,
    pulseSignal,
    txFeedback,
    refreshSpecimens,
    registerProtocol,
    auditProtocol,
    executeClawback,
    resetTxFeedback,
    emitPulse,
  };
}
