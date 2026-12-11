export type Locale = "en" | "zh";

export interface VitreousDict {
  // Act 01 Surface
  surfaceBadge: string;
  brandSub: string;
  surfaceLightLabel: string;
  metricEscrowLocked: string;
  metricMonitored: string;
  metricClawedBack: string;
  airlockSealed: string;
  airlockOpen: string;
  airlockSub: string;
  scrollCue: string;

  // Act 02 Specimen Gallery
  galleryHeading: string;
  gallerySub: string;
  motilityLabel: string;
  inspectSpecimen: string;
  activeSpecimenTag: string;

  // Act 03 Neural Dissection Bench
  dissectionHeading: string;
  dissectionSub: string;
  liveCaptureLabel: string;
  consensusTraceLabel: string;
  consensusVoteLabel: string;
  triggerAuditBtn: string;
  auditingBtn: string;
  connectToAuditBtn: string;
  sandboxAuditBtn: string;

  // Act 04 Calcified Necrotic Quarantine
  necroticHeading: string;
  necroticSub: string;
  stampMain: string;
  stampSub: string;
  noCodeDays: string;
  repoStatusAbandoned: string;
  escrowStatusReady: string;
  escrowStatusExecuted: string;
  clawbackWindowLabel: string;
  slidePrompt: string;
  slideConfirmed: string;
  slideExecuting: string;
  selectNecroticHint: string;

  // Act 05 Abyssal Vault & Decompression Hatch
  vaultHeading: string;
  vaultSub: string;
  returnedToDaoLabel: string;
  enlistTitle: string;
  fieldName: string;
  fieldRepoUrl: string;
  fieldDocsUrl: string;
  fieldEscrow: string;
  fieldRecipient: string;
  fieldScope: string;
  deployGuardianBtn: string;
  deployingGuardianBtn: string;
  sandboxVaultNotice: string;

  // Diegetic Umbilical & Airlock Chamber
  chainLive: string;
  chainSandbox: string;
  chainSyncing: string;
  chainOffline: string;
  airlockChamberTitle: string;
  airlockChamberSub: string;
  detectedWallets: string;
  noWalletMsg: string;
  disconnect: string;
  switchStudioNet: string;
  gaslessHint: string;
  audioOn: string;
  audioOff: string;

  // Tx Lifecycle
  txSwitching: string;
  txSign: string;
  txSubmitted: string;
  txProbing: string;
  txConsensus: string;
  txFinalized: string;
  txFailed: string;

  statusLabels: Record<string, string>;
}

export const DICTIONARY: Record<Locale, VitreousDict> = {
  en: {
    surfaceBadge: "[01] TOP / 0m // SURFACE LEVEL",
    brandSub: "GHOST-PROTOCOL & SOFT-RUG CLAWBACK SENTINEL // POWERED BY GENLAYER",
    surfaceLightLabel: "0m // STERILE SURFACE // LIGHT LEVEL 100%",
    metricEscrowLocked: "TOTAL ESCROW LOCKED",
    metricMonitored: "MONITORED SPECIMENS",
    metricClawedBack: "ELIGIBLE / RECLAIMED",
    airlockSealed: "AIRLOCK SEALED // AUTHENTICATE",
    airlockOpen: "OPERATOR SEAL ACTIVE",
    airlockSub: "Pressurized StudioNet 61999 Umbilical",
    scrollCue: "DESCEND INTO THE ABYSSAL SHAFT",

    galleryHeading: "900m // TRANSLUCENT SPECIMEN GALLERY",
    gallerySub: "DAO GRANT VITALITY OBSERVATION · SELECT ANY JAR TO DISSECT",
    motilityLabel: "MOTILITY",
    inspectSpecimen: "LOAD INTO 2000m BENCH",
    activeSpecimenTag: "IN DISSECTION FOCUS",

    dissectionHeading: "2000m // NEURAL DISSECTION & AUDIT BENCH",
    dissectionSub: "GENLAYER NON-DETERMINISTIC WEB INSPECTION // gl.nondet.web.render",
    liveCaptureLabel: "LIVE WEB CAPTURE STREAM",
    consensusTraceLabel: "REAL-TIME SYNAPSE CONSENSUS",
    consensusVoteLabel: "VITALITY INDEX",
    triggerAuditBtn: "TRIGGER PULSE AUDIT // StudioNet 61999",
    auditingBtn: "SYNAPSE CONSENSUS PROBING...",
    connectToAuditBtn: "UNSEAL AIRLOCK WALLET TO AUDIT",
    sandboxAuditBtn: "TRIGGER PULSE AUDIT // SANDBOX",

    necroticHeading: "3100m // CALCIFIED NECROTIC ZONE",
    necroticSub: "GHOST-PROTOCOL QUARANTINE // VERDICT: NECROTIC",
    stampMain: "NECROTIC",
    stampSub: "// SOFT-RUG VERIFIED",
    noCodeDays: "DAYS NO CODE ACTIVITY",
    repoStatusAbandoned: "REPOSITORY ABANDONED / STALLED",
    escrowStatusReady: "100% ESCROW CLAWBACK UNLOCKED",
    escrowStatusExecuted: "CLAWBACK EXECUTED ON-CHAIN",
    clawbackWindowLabel: "CLAWBACK TRIGGER // NECROTIC TERMINATION",
    slidePrompt: "SLIDE GLASS LATCH RIGHT TO RECLAIM DAO ESCROW",
    slideConfirmed: "CLAWBACK FINALIZED · RETURNED TO DAO VAULT",
    slideExecuting: "EXECUTING ON-CHAIN CLAWBACK...",
    selectNecroticHint: "Audit a stalled protocol at 2000m or inspect ZERO_ROUTER below.",

    vaultHeading: "4000m // ABYSSAL VAULT // ENLISTMENT HATCH",
    vaultSub: "SEAL NEW PROTOCOL GRANTS INTO THE CONTINUOUS VITALITY SHAFT",
    returnedToDaoLabel: "VERIFIED CLAWBACK POOL",
    enlistTitle: "DECOMPRESSION HATCH // ENLIST NEW SPECIMEN",
    fieldName: "PROTOCOL SPECIMEN CODENAME",
    fieldRepoUrl: "LIVE REPOSITORY URL (https://)",
    fieldDocsUrl: "LIVE DOCUMENTATION URL (https://)",
    fieldEscrow: "ESCROW DEPOSIT AMOUNT (GEN)",
    fieldRecipient: "DAO CLAWBACK RECIPIENT ADDRESS",
    fieldScope: "GRANT DELIVERABLE & MAINTENANCE SCOPE",
    deployGuardianBtn: "SEAL SPECIMEN & DEPLOY SENTINEL",
    deployingGuardianBtn: "SEALING INTO STUDIONET...",
    sandboxVaultNotice:
      "Sandbox Chamber Active: New specimens appear immediately in the 900m Gallery.",

    chainLive: "STUDIONET 61999 // LIVE",
    chainSandbox: "STUDIONET 61999 // SANDBOX",
    chainSyncing: "SYNCING SHAFT",
    chainOffline: "RPC RETRY",
    airlockChamberTitle: "BIOMETRIC AIRLOCK CHAMBER",
    airlockChamberSub: "EIP-6963 Auto-Discovery · StudioNet 61999",
    detectedWallets: "DETECTED BIOMETRIC KEYS",
    noWalletMsg:
      "No EVM browser wallet detected. Install MetaMask, Rabby, OKX, or Bitget Wallet to unseal the airlock.",
    disconnect: "SEAL & EXIT",
    switchStudioNet: "PRESSURIZE TO STUDIONET (61999)",
    gaslessHint: "0 GEN REQUIRED // GASLESS EXECUTION ON STUDIONET",
    audioOn: "Hydrophone Sonar Active",
    audioOff: "Hydrophone Muted",

    txSwitching: "Pressurizing wallet to StudioNet (61999)...",
    txSign: "Authorize biometric signature in wallet...",
    txSubmitted: "Specimen transaction broadcast to StudioNet...",
    txProbing: "Validators probing live GitHub & Docs URLs...",
    txConsensus: "Optimistic Democracy computing vitality index...",
    txFinalized: "Specimen state finalized on StudioNet.",
    txFailed: "Operation aborted or contract reverted.",

    statusLabels: {
      PENDING: "PENDING",
      VITAL: "VITAL",
      DORMANT: "DORMANT",
      NECROTIC: "NECROTIC",
    },
  },
  zh: {
    surfaceBadge: "[01] 表层 / 0m // 无菌海面",
    brandSub: "僵尸协议与软跑路活体追回哨兵 // 由 GENLAYER 智能合约驱动",
    surfaceLightLabel: "0m // 无菌表层 // 光照衰减 100%",
    metricEscrowLocked: "托管锁仓总额",
    metricMonitored: "在检协议标本",
    metricClawedBack: "可追回 / 已收回",
    airlockSealed: "气密锁未启 // 接入钱包密钥",
    airlockOpen: "操作员气密锁已激活",
    airlockSub: "GenLayer StudioNet 61999 深潜脐带",
    scrollCue: "向下滑动，潜入深海标本竖井",

    galleryHeading: "900m // 透明标本陈列廊",
    gallerySub: "DAO 生态拨款活体代谢观测 · 点击任意玻璃罐装入解剖台",
    motilityLabel: "活体活性",
    inspectSpecimen: "装入 2000m 解剖台",
    activeSpecimenTag: "当前解剖聚焦",

    dissectionHeading: "2000m // 神经解剖与链上审查台",
    dissectionSub: "GENLAYER 实时公网抓取与语义共识 // gl.nondet.web.render",
    liveCaptureLabel: "实时网页抓取切片流",
    consensusTraceLabel: "实时验证者神经突触共识",
    consensusVoteLabel: "活体生命指数",
    triggerAuditBtn: "按压薄膜阀 · 发起脉搏复检 (StudioNet)",
    auditingBtn: "全网神经突触共识探针扫描中...",
    connectToAuditBtn: "开启气密锁钱包以发起链上复检",
    sandboxAuditBtn: "按压薄膜阀 · 执行活体脉搏复检",

    necroticHeading: "3100m // 钙化坏死隔离带",
    necroticSub: "僵尸协议检疫封存 // 链上裁决：NECROTIC",
    stampMain: "NECROTIC",
    stampSub: "// 软跑路已链上确证",
    noCodeDays: "天无代码更新活动",
    repoStatusAbandoned: "核心代码仓库荒废 / 实质停摆",
    escrowStatusReady: "100% 剩余拨款追回通道已解锁",
    escrowStatusExecuted: "链上资金追回已执行完毕",
    clawbackWindowLabel: "物理推栓 // 坏死协议拨款清算",
    slidePrompt: "按住并向右推到底，拉断封条追回 DAO 拨款",
    slideConfirmed: "拨款已成功追回并原路退回 DAO 金库",
    slideExecuting: "正在向 StudioNet 广播追回指令...",
    selectNecroticHint: "可在 2000m 对停摆项目复检，或直接检视下方 ZERO_ROUTER 标本。",

    vaultHeading: "4000m // 深渊金库与真空投放舱",
    vaultSub: "将新的 DAO 拨款协议封入玻璃罐，启动全天候语义活体监控",
    returnedToDaoLabel: "确证软跑路追回资金池",
    enlistTitle: "减压投放舱 // 封入新协议标本",
    fieldName: "协议标本代号",
    fieldRepoUrl: "公开代码仓库链接 (https://)",
    fieldDocsUrl: "公开文档/状态页链接 (https://)",
    fieldEscrow: "托管拨款总额 (GEN)",
    fieldRecipient: "DAO 追回资金接收地址",
    fieldScope: "拨款承诺与持续维护范围",
    deployGuardianBtn: "合上舱门 · 写入链上哨兵监控",
    deployingGuardianBtn: "正在封存写入 STUDIONET...",
    sandboxVaultNotice:
      "当前为深海演练沙盒：封存的新标本会立即浮现在 900m 标本廊中。",

    chainLive: "STUDIONET 61999 // 实链",
    chainSandbox: "STUDIONET 61999 // 沙盒",
    chainSyncing: "竖井同步中",
    chainOffline: "节点重连",
    airlockChamberTitle: "生物特征气密减压舱",
    airlockChamberSub: "EIP-6963 自动发现 · StudioNet 61999",
    detectedWallets: "已探测浏览器密钥",
    noWalletMsg:
      "未检测到 EVM 钱包插件。请安装 MetaMask、Rabby、OKX 或 Bitget 钱包以开启气密舱。",
    disconnect: "封闭并断开",
    switchStudioNet: "加压切换至 STUDIONET (61999)",
    gaslessHint: "免 GAS 交互 // StudioNet 0 GEN 即可签名",
    audioOn: "深海声呐水听器已开",
    audioOff: "深海声呐静音",

    txSwitching: "正在将钱包切换至 StudioNet (61999)...",
    txSign: "请在钱包中确认生物特征签名...",
    txSubmitted: "交易已通过脐带广播至 StudioNet...",
    txProbing: "验证者正在实时抓取仓库与文档公网数据...",
    txConsensus: "乐观民主共识正在测算协议活体指数...",
    txFinalized: "标本生命态与追回权限已刻入链上。",
    txFailed: "操作被拒绝或合约执行回滚。",

    statusLabels: {
      PENDING: "待检疫",
      VITAL: "活体健康",
      DORMANT: "休眠预警",
      NECROTIC: "坏死软跑路",
    },
  },
};
