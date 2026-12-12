export type VitalityStatus = "PENDING" | "UNKNOWN" | "VITAL" | "DORMANT" | "NECROTIC";

export interface ProtocolSpecimen {
  protocol_id: string;
  name: string;
  repo_url: string;
  docs_url: string;
  escrow_amount: string;
  dao_recipient: string;
  grant_scope: string;
  status: VitalityStatus;
  motility_score: number; // 0..100
  inactive_days: number | null;
  last_activity_at?: string;
  activity_source?: string;
  clawback_bps: number; // 0, 5000, or 10000
  clawback_executed: boolean;
  soft_rug_signal: string;
  autopsy_summary: string;
  source_excerpt: string;
  source_status: string;
  submitter: string;
  last_auditor: string;
  audit_runs: number;
}

export interface VaultStats {
  total_protocols: number;
  total_audits: number;
  vital_count: number;
  dormant_count: number;
  necrotic_count: number;
  pending_count: number;
  clawbacks_executed: number;
}

export type TxLifecyclePhase =
  | "IDLE"
  | "SWITCHING_NETWORK"
  | "AWAITING_SIGNATURE"
  | "SUBMITTED"
  | "PROBING_WEB"
  | "SYNAPSE_CONSENSUS"
  | "FINALIZED"
  | "FAILED";

export const VITREOUS_NETWORK = {
  chainId: 61999,
  chainIdHex: "0xf22f",
  chainName: "GenLayer StudioNet",
  rpcUrl: "https://studio.genlayer.com/api",
  explorerUrl: "https://explorer-studio.genlayer.com",
  nativeCurrency: {
    name: "GEN",
    symbol: "GEN",
    decimals: 18,
  },
} as const;

/** The zero address selects the local sandbox. A StudioNet address enables live reads and writes. */
export const VITREOUS_CONTRACT_ADDRESS =
  "0xBD5182c44E5DEF80deAF324dA006E4F740CfFfE9" as `0x${string}`;

export const IS_VITREOUS_LIVE =
  VITREOUS_CONTRACT_ADDRESS.toLowerCase() !==
  "0x0000000000000000000000000000000000000000";

export interface DepthActMeta {
  id: string;
  code: string;
  depthMeters: number;
  labelEn: string;
  labelZh: string;
}

export const DEPTH_ACTS: DepthActMeta[] = [
  { id: "act-surface", code: "01", depthMeters: 0, labelEn: "SURFACE", labelZh: "无菌表层" },
  { id: "act-gallery", code: "02", depthMeters: 900, labelEn: "SPECIMENS", labelZh: "标本廊" },
  { id: "act-dissection", code: "03", depthMeters: 2000, labelEn: "DISSECTION", labelZh: "神经解剖" },
  { id: "act-necrotic", code: "04", depthMeters: 3100, labelEn: "NECROTIC", labelZh: "钙化隔离" },
  { id: "act-vault", code: "05", depthMeters: 4000, labelEn: "VAULT", labelZh: "深渊投放" },
];

// Used ONLY when VITREOUS_CONTRACT_ADDRESS is 0x0000... (pre-deployment showcase)
export const SANDBOX_SPECIMENS: ProtocolSpecimen[] = ([
  ["VITAL", 100, 7, 0],
  ["DORMANT", 50, 190, 5000],
  ["NECROTIC", 0, 400, 10000],
  ["PENDING", 0, null, 0],
] as const).map(([status, score, days, eligibility], index) => ({
  protocol_id: `DEMO-0${index + 1}`,
  name: `Demo ${status}`,
  repo_url: "",
  docs_url: "",
  escrow_amount: "0 GEN",
  dao_recipient: "",
  grant_scope: "Simulated maintenance review",
  status,
  motility_score: score,
  inactive_days: days,
  clawback_bps: eligibility,
  clawback_executed: false,
  soft_rug_signal: "",
  autopsy_summary: "Local simulation. No repository was queried or funds moved.",
  source_excerpt: "",
  source_status: "SIMULATED",
  submitter: "",
  last_auditor: "",
  audit_runs: 0,
}));

export function formatShortAddress(addr: string): string {
  if (!addr || addr.length < 10) return addr || "—";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function parseNumericGen(amountStr: string): number {
  const amount = amountStr.trim();
  if (!/^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)(?:\.[0-9]+)?(?:\s+GEN)?$/i.test(amount)) return 0;
  const n = Number(amount.replace(/,|\s+GEN$/gi, ""));
  return Number.isFinite(n) ? n : 0;
}

export function formatGenTotal(n: number): string {
  return `${n.toLocaleString("en-US", { maximumFractionDigits: 8 })} GEN`;
}
