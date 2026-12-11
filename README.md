# VITREOUS

[Open VITREOUS](https://halihalibt.github.io/vitreous-genlayer/) · [StudioNet contract](https://explorer-studio.genlayer.com/contracts/0x3D9967cc45CE039D83A133dd3ffcA609c4D7f765)

VITREOUS records evidence-backed maintenance reviews for open-source Ethereum infrastructure on GenLayer StudioNet (61999). Reviewers can register a funded scope, inspect audit evidence, and record a clawback decision in an on-chain register.

## Review lifecycle

1. In the Vault, register a specimen with a repository URL, a documentation URL, the grant scope, the declared grant amount and the intended recipient. The contract assigns a sequential ID and starts the specimen at `PENDING`.
2. From the Dissection Bench, trigger a pulse audit. Each participating evaluator renders both public sources and evaluates the material against the grant scope. The contract checks the structured output and verifies the quoted excerpt against the retrieved source. A validator independently assesses the evidence and requires the same status, a score within 25 points, and the same resulting eligibility tier.
3. Inspect the verdict, supporting excerpt and eligibility in the app. The Quarantine latch records an eligible clawback once. A recorded action closes further audits for that specimen.

| Deterministic classification | Eligibility |
| --- | ---: |
| Model returns `NECROTIC` or score below 25 | 100% |
| Otherwise, model returns `DORMANT` or score below 65 | 50% |
| Otherwise `VITAL` | 0% |

## StudioNet verification

| Specimen | On-chain status | Score | Clawback eligibility |
| --- | --- | ---: | --- |
| VTR-01 · Ethereum Consensus Specifications | `VITAL` | 85 | 0% |
| VTR-02 · Mist Browser and Ethereum Wallet | `NECROTIC` | 0 | 100%, unrecorded |
| VTR-03 · Go Ethereum | `PENDING` | 50 | No audit performed |

The deployment, three registrations and two audits all reached `FINALIZED / SUCCESS / MAJORITY_AGREE`. [Transaction hashes and state readback](evidence/studionet.json) · [Deployment history](evidence/README.md)

A browser wallet regression test registered, audited and recorded the eligible clawback of VTR-04. All three writes finalized successfully. VTR-02 remained eligible with its clawback unrecorded, and VTR-03 stayed pending. [Wallet workflow receipts and readback](evidence/wallet-workflow.json)

## Local development

```sh
python -m pip install genvm-linter
genvm-lint check contracts/vitreous_sentinel.py --json
cd frontend
npm ci
npm run build
npm run dev
```

The application runs at `http://localhost:5173`. A nonzero contract address in `frontend/src/config/vitreous.ts` enables the wallet and StudioNet workflow. The zero address enables the built-in sandbox. Connect an EIP-6963 wallet on chain 61999 for live writes. StudioNet protocol fees are paid in test GEN, available through the [Studio faucet](https://studio.genlayer.com/).

## Contract interface

- `register_protocol(name, repo_url, docs_url, escrow_amount, dao_recipient, grant_scope)`
- `audit_protocol(protocol_id)`
- `execute_clawback(protocol_id)`
- `get_protocol(protocol_id)`, `list_protocols()`, and `get_vault_stats()`

## Limits

Declared amounts and recipients are user-supplied metadata. The contract records decisions without custody or transfers. Registration, audits, and eligible clawback recording are permissionless. Use an independent governance process for actual grant disbursements and recovery.

The audit covers the bounded text visible at the two supplied URLs when validators render them. It can miss maintenance activity absent from those sources. A maintenance verdict describes that evidence and scope. It cannot establish fraud or a project's overall financial condition. Failed renders, invalid model output and disputed eligibility can prevent the audit from updating the stored verdict.

StudioNet writes quote protocol fees before requesting a wallet signature. The app waits for a finalized receipt, checks the execution result, and refreshes the contract readback. The explorer links in the evidence provide an independent record of the transactions.
