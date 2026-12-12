# VITREOUS

[Open VITREOUS](https://halihalibt.github.io/vitreous-genlayer/) · [StudioNet contract](https://explorer-studio.genlayer.com/contracts/0xBD5182c44E5DEF80deAF324dA006E4F740CfFfE9)

VITREOUS records evidence-backed maintenance reviews for open-source Ethereum infrastructure on GenLayer StudioNet (61999). Reviewers can register a declared grant scope, inspect audit evidence, and record a clawback decision in an on-chain register.

## Review lifecycle

1. In the Vault, register a specimen with a repository URL, a documentation URL, the grant scope, the declared grant amount and the intended recipient. The contract assigns a sequential ID and starts the specimen at `PENDING`.
2. From the Dissection Bench, audit a public GitHub repository. The leader and each validator independently fetch its canonical GitHub API record and compare the repository, `pushed_at`, archive flag, elapsed full UTC days and policy outcome. Elapsed days use the transaction timestamp.
3. Inspect the evidence and eligibility. The latch records an eligible decision once. Recording closes further audits for that specimen.

| Verified GitHub metadata | Status | Eligible share of declared amount |
| --- | --- | ---: |
| Archived repository | `NECROTIC` | 100% |
| Unarchived, last push at least 180 full days ago | `DORMANT` | 50% |
| Unarchived, last push within 180 full days | `VITAL` | 0% |
| Missing, inaccessible, mismatched or invalid metadata | `UNKNOWN` | 0% |
| No audit yet | `PENDING` | 0% |

## StudioNet verification

The current deployment, four registrations and three audits reached `FINALIZED / SUCCESS / MAJORITY_AGREE`. Finalized state recorded a recent push for Ethereum Consensus Specifications, archival for Mist, and `UNKNOWN` for an unavailable repository. Go Ethereum remains `PENDING`. Mist retains eligibility with no decision recorded. [Current receipts and state readback](evidence/github-activity.json)

[Deployment history](evidence/README.md) includes the prior deployment and original failure record. Its [initial receipts](evidence/studionet.json) and [browser wallet regression](evidence/wallet-workflow.json) describe the previous contract. Specimen IDs are local to each deployment.

## Local development

```sh
python -m pip install genvm-linter
python -m unittest discover -s tests -v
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

GitHub's last-push timestamp is repository-wide and may reflect any branch. The documentation URL and maintenance scope are user-supplied references. The audit measures GitHub activity and archival, and cannot establish fraud, deliverable completion, or work in other repositories. If validators disagree, consensus may reject the write without changing the prior state.

StudioNet writes quote protocol fees before requesting a wallet signature. The UI displays the transaction hash, waits for finalization, checks execution and reports whether the resulting business state was verified by a finalized-state read.
