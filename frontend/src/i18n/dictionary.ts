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
    brandSub: "REPOSITORY MAINTENANCE & GRANT REVIEW // POWERED BY GENLAYER",
    surfaceLightLabel: "0m // STERILE SURFACE // LIGHT LEVEL 100%",
    metricEscrowLocked: "TOTAL DECLARED AMOUNT",
    metricMonitored: "MONITORED SPECIMENS",
    metricClawedBack: "ELIGIBLE DECLARED AMOUNT",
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
    dissectionSub: "GENLAYER CONSENSUS // GITHUB REPOSITORY METADATA",
    liveCaptureLabel: "RECORDED GITHUB EVIDENCE",
    consensusTraceLabel: "REPOSITORY ACTIVITY INDEX",
    consensusVoteLabel: "VITALITY INDEX",
    triggerAuditBtn: "TRIGGER PULSE AUDIT // StudioNet 61999",
    auditingBtn: "SYNAPSE CONSENSUS PROBING...",
    connectToAuditBtn: "UNSEAL AIRLOCK WALLET TO AUDIT",
    sandboxAuditBtn: "TRIGGER PULSE AUDIT // SANDBOX",

    necroticHeading: "3100m // ELIGIBILITY REVIEW",
    necroticSub: "MAINTENANCE REVIEW // REPOSITORY STATUS",
    stampMain: "NECROTIC",
    stampSub: "// MAINTENANCE STATUS ONLY",
    noCodeDays: "DAYS SINCE LAST GITHUB PUSH",
    repoStatusAbandoned: "REPOSITORY MAINTENANCE FLAG",
    escrowStatusReady: "ELIGIBLE FOR A REVIEW DECISION",
    escrowStatusExecuted: "DECISION RECORDED · NO TRANSFER",
    clawbackWindowLabel: "RECORD CLAWBACK DECISION",
    slidePrompt: "SLIDE RIGHT TO RECORD DECISION",
    slideConfirmed: "CLAWBACK FINALIZED · DECISION RECORDED",
    slideExecuting: "RECORDING ON-CHAIN DECISION...",
    selectNecroticHint: "No eligible repository is selected. Audit a repository at 2000m.",

    vaultHeading: "4000m // ABYSSAL VAULT // ENLISTMENT HATCH",
    vaultSub: "REGISTER GRANT METADATA · NO FUNDS DEPOSITED",
    returnedToDaoLabel: "ELIGIBLE DECLARED AMOUNT",
    enlistTitle: "DECOMPRESSION HATCH // ENLIST NEW SPECIMEN",
    fieldName: "PROTOCOL SPECIMEN CODENAME",
    fieldRepoUrl: "LIVE REPOSITORY URL (https://)",
    fieldDocsUrl: "LIVE DOCUMENTATION URL (https://)",
    fieldEscrow: "DECLARED AMOUNT (GEN)",
    fieldRecipient: "PROPOSED RECIPIENT ADDRESS",
    fieldScope: "GRANT DELIVERABLE & MAINTENANCE SCOPE",
    deployGuardianBtn: "REGISTER SPECIMEN",
    deployingGuardianBtn: "SEALING INTO STUDIONET...",
    sandboxVaultNotice:
      "Sandbox Chamber Active: New specimens appear immediately in the 900m Gallery.",

    chainLive: "STUDIONET 61999 // LIVE",
    chainSandbox: "LOCAL SIMULATION · NO CHAIN WRITES",
    chainSyncing: "SYNCING SHAFT",
    chainOffline: "RPC RETRY",
    airlockChamberTitle: "BIOMETRIC AIRLOCK CHAMBER",
    airlockChamberSub: "EIP-6963 Auto-Discovery · StudioNet 61999",
    detectedWallets: "DETECTED BIOMETRIC KEYS",
    noWalletMsg:
      "No EVM browser wallet detected. Install MetaMask, Rabby, OKX, or Bitget Wallet to unseal the airlock.",
    disconnect: "SEAL & EXIT",
    switchStudioNet: "PRESSURIZE TO STUDIONET (61999)",
    gaslessHint: "STUDIONET PROTOCOL FEES // TEST GEN",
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
      UNKNOWN: "UNKNOWN",
      VITAL: "VITAL",
      DORMANT: "DORMANT",
      NECROTIC: "NECROTIC",
    },
  },
  zh: {
    surfaceBadge: "[01] 表层 / 0m // 无菌海面",
    brandSub: "仓库维护与拨款复核 // 由 GENLAYER 智能合约驱动",
    surfaceLightLabel: "0m // 无菌表层 // 光照衰减 100%",
    metricEscrowLocked: "申报金额合计",
    metricMonitored: "在检协议标本",
    metricClawedBack: "符合复核资格的申报金额",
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
    dissectionSub: "GENLAYER 共识 // GITHUB 仓库元数据",
    liveCaptureLabel: "已记录的 GitHub 证据",
    consensusTraceLabel: "仓库活动指标",
    consensusVoteLabel: "活体生命指数",
    triggerAuditBtn: "按压薄膜阀 · 发起脉搏复检 (StudioNet)",
    auditingBtn: "全网神经突触共识探针扫描中...",
    connectToAuditBtn: "开启气密锁钱包以发起链上复检",
    sandboxAuditBtn: "按压薄膜阀 · 执行活体脉搏复检",

    necroticHeading: "3100m // 追回资格复核",
    necroticSub: "维护复核 // 仓库状态",
    stampMain: "NECROTIC",
    stampSub: "// 仅代表维护状态",
    noCodeDays: "天未向 GitHub 推送",
    repoStatusAbandoned: "仓库维护状态标记",
    escrowStatusReady: "具备记录追回决定的资格",
    escrowStatusExecuted: "决定已记录 · 未转账",
    clawbackWindowLabel: "记录追回决定",
    slidePrompt: "向右推动以记录追回决定",
    slideConfirmed: "追回决定已在链上确认",
    slideExecuting: "正在向 StudioNet 广播追回指令...",
    selectNecroticHint: "未选中符合资格的仓库。可在 2000m 发起审查。",

    vaultHeading: "4000m // 深渊金库与真空投放舱",
    vaultSub: "登记拨款信息 · 不收取存款",
    returnedToDaoLabel: "符合复核资格的申报金额",
    enlistTitle: "减压投放舱 // 封入新协议标本",
    fieldName: "协议标本代号",
    fieldRepoUrl: "公开代码仓库链接 (https://)",
    fieldDocsUrl: "公开文档/状态页链接 (https://)",
    fieldEscrow: "申报金额 (GEN)",
    fieldRecipient: "拟议接收地址",
    fieldScope: "拨款承诺与持续维护范围",
    deployGuardianBtn: "合上舱门 · 写入链上哨兵监控",
    deployingGuardianBtn: "正在封存写入 STUDIONET...",
    sandboxVaultNotice:
      "当前为深海演练沙盒：封存的新标本会立即浮现在 900m 标本廊中。",

    chainLive: "STUDIONET 61999 // 实链",
    chainSandbox: "本地模拟 · 不写链",
    chainSyncing: "竖井同步中",
    chainOffline: "节点重连",
    airlockChamberTitle: "生物特征气密减压舱",
    airlockChamberSub: "EIP-6963 自动发现 · StudioNet 61999",
    detectedWallets: "已探测浏览器密钥",
    noWalletMsg:
      "未检测到 EVM 钱包插件。请安装 MetaMask、Rabby、OKX 或 Bitget 钱包以开启气密舱。",
    disconnect: "封闭并断开",
    switchStudioNet: "加压切换至 STUDIONET (61999)",
    gaslessHint: "StudioNet 协议费用 // 使用测试 GEN",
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
      PENDING: "待审查",
      UNKNOWN: "未知",
      VITAL: "活体健康",
      DORMANT: "休眠预警",
      NECROTIC: "坏死软跑路",
    },
  },
};
