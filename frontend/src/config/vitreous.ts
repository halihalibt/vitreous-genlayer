export type VitalityStatus = "PENDING" | "VITAL" | "DORMANT" | "NECROTIC";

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
  inactive_days: number;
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
  "0x3D9967cc45CE039D83A133dd3ffcA609c4D7f765" as `0x${string}`;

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
export const SANDBOX_SPECIMENS: ProtocolSpecimen[] = [
  {
    protocol_id: "VTR-01",
    name: "AURA_LEND",
    repo_url:
      "https://raw.githubusercontent.com/ethereum/go-ethereum/master/README.md",
    docs_url: "https://docs.genlayer.com/",
    escrow_amount: "4,850,000 GEN",
    dao_recipient: "0x71cE91A428B093C3F59a23E8A44a10f92b319A02",
    grant_scope:
      "Autonomous liquidity risk engine & open-source liquidation monitor with weekly release cadence.",
    status: "VITAL",
    motility_score: 96,
    inactive_days: 2,
    clawback_bps: 0,
    clawback_executed: false,
    soft_rug_signal: "",
    autopsy_summary:
      "Continuous repository commits, active release notes, and verified documentation endpoints. Specimen exhibits full metabolic vitality.",
    source_excerpt:
      "GET github.com/aura-lend/core -> Latest tagged release verified; CI pipeline green; API docs reachable with updated audit references.",
    source_status: "REACHABLE",
    submitter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    last_auditor: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    audit_runs: 2,
  },
  {
    protocol_id: "VTR-02",
    name: "NEBULA_DEX",
    repo_url:
      "https://raw.githubusercontent.com/genlayerlabs/genlayer-project-boilerplate/main/README.md",
    docs_url: "https://docs.genlayer.com/",
    escrow_amount: "3,100,000 GEN",
    dao_recipient: "0x9b21C88f014E33a756D9e7C42b10817F90e311F8",
    grant_scope:
      "Cross-rollup orderbook matcher & SDK maintenance funded under Season 2 Ecosystem Grant.",
    status: "DORMANT",
    motility_score: 41,
    inactive_days: 68,
    clawback_bps: 5000,
    clawback_executed: false,
    soft_rug_signal:
      "68 days since last core contract commit; open security issues unaddressed; docs changelog stalled.",
    autopsy_summary:
      "Metabolic slowdown detected across repository and documentation sources. Specimen placed under 50% dormancy hold pending developer sign-of-life.",
    source_excerpt:
      "GET github.com/nebula-dex/matcher -> Last commit 68 days ago; 14 unresolved pull requests; status page shows degraded indexer heartbeat.",
    source_status: "REACHABLE",
    submitter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    last_auditor: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    audit_runs: 1,
  },
  {
    protocol_id: "VTR-03",
    name: "ZERO_ROUTER",
    repo_url:
      "https://raw.githubusercontent.com/genlayerlabs/genlayer-project-boilerplate/main/package.json",
    docs_url: "https://docs.genlayer.com/",
    escrow_amount: "2,400,000 GEN",
    dao_recipient: "0x4f89E20C147D88b2109A53E41F27B93e60c477a1",
    grant_scope:
      "Zero-latency cross-chain solver network & continuous mainnet telemetry uptime.",
    status: "NECROTIC",
    motility_score: 0,
    inactive_days: 184,
    clawback_bps: 10000,
    clawback_executed: false,
    soft_rug_signal:
      "SOFT-RUG CONFIRMED: Repository abandoned > 180 days; core endpoints deprecated; zero maintainer responses.",
    autopsy_summary:
      "Optimistic Democracy consensus confirmed total protocol necrosis. 100% of remaining 2,400,000 GEN grant escrow is unlocked for immediate DAO clawback.",
    source_excerpt:
      "GET github.com/zero-router/core -> Notice: repository archived & unmaintained; solver API returning 410 Gone; roadmap deliverables missing.",
    source_status: "REACHABLE",
    submitter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    last_auditor: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    audit_runs: 1,
  },
  {
    protocol_id: "VTR-04",
    name: "ECHO_BRIDGE",
    repo_url:
      "https://raw.githubusercontent.com/ethereum/go-ethereum/master/README.md",
    docs_url: "https://docs.genlayer.com/",
    escrow_amount: "1,900,000 GEN",
    dao_recipient: "0x55a1F7C2089143dB92E70b112D44C8a210f491C3",
    grant_scope:
      "Optimistic relay verifier & open-source proof explorer for institutional DAO treasuries.",
    status: "PENDING",
    motility_score: 50,
    inactive_days: 0,
    clawback_bps: 0,
    clawback_executed: false,
    soft_rug_signal: "",
    autopsy_summary:
      "Fresh specimen sealed in observation jar. Descent to 2000m Dissection Bench to trigger live GenVM vitality audit.",
    source_excerpt:
      "Awaiting gl.nondet.web.render capture across repository and live documentation URLs...",
    source_status: "PENDING",
    submitter: "0x0667E16B3F356340fB40B8984f17496b5e552721",
    last_auditor: "",
    audit_runs: 0,
  },
];

export function formatShortAddress(addr: string): string {
  if (!addr || addr.length < 10) return addr || "—";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function parseNumericGen(amountStr: string): number {
  const cleaned = amountStr.replace(/[^0-9.]/g, "");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function formatGenTotal(n: number): string {
  return `${Math.round(n).toLocaleString("en-US")} GEN`;
}
