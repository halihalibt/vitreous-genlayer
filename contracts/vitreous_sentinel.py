# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

from dataclasses import dataclass
from datetime import datetime, timezone
import json
import re

from genlayer import *


@allow_storage
@dataclass
class Specimen:
    protocol_id: str
    name: str
    repo_url: str
    docs_url: str
    escrow_amount: str
    dao_recipient: str
    grant_scope: str
    status: str
    motility_score: u8
    inactive_days: u64
    last_activity_at: str
    activity_source: str
    clawback_bps: u64
    clawback_executed: bool
    soft_rug_signal: str
    autopsy_summary: str
    source_excerpt: str
    source_status: str
    submitter: str
    last_auditor: str
    audit_runs: u64

    def record(self) -> dict:
        return {
            "protocol_id": self.protocol_id,
            "name": self.name,
            "repo_url": self.repo_url,
            "docs_url": self.docs_url,
            "escrow_amount": self.escrow_amount,
            "dao_recipient": self.dao_recipient,
            "grant_scope": self.grant_scope,
            "status": self.status,
            "motility_score": int(self.motility_score),
            "inactive_days": int(self.inactive_days) if self.last_activity_at else None,
            "last_activity_at": self.last_activity_at,
            "activity_source": self.activity_source,
            "clawback_bps": int(self.clawback_bps),
            "clawback_executed": self.clawback_executed,
            "soft_rug_signal": self.soft_rug_signal,
            "autopsy_summary": self.autopsy_summary,
            "source_excerpt": self.source_excerpt,
            "source_status": self.source_status,
            "submitter": self.submitter,
            "last_auditor": self.last_auditor,
            "audit_runs": int(self.audit_runs),
        }


def _github_repository(url: str) -> str:
    match = re.fullmatch(
        r"https://(?:(?:github\.com|raw\.githubusercontent\.com)/|api\.github\.com/repos/)"
        r"([A-Za-z0-9-]+)/([A-Za-z0-9_.-]+)(?:/[^?#\s]*)?/?",
        url,
    )
    if not match:
        return ""
    owner, repo = match.groups()
    if repo.endswith(".git"):
        repo = repo[:-4]
    if repo in ("", ".", ".."):
        return ""
    return f"{owner}/{repo}".lower()


def _github_activity(repo: str, now: datetime) -> dict:
    source = "https://api.github.com/repos/" + repo
    unknown = {
        "activity_source": source,
        "last_activity_at": "",
        "inactive_days": 0,
        "archived": False,
        "status": "UNKNOWN",
        "motility_score": 0,
        "clawback_bps": 0,
    }
    try:
        response = gl.nondet.web.get(source)
        metadata = json.loads(response.body)
        if metadata["full_name"].lower() != repo or type(metadata["archived"]) is not bool:
            return unknown
        pushed_at = metadata["pushed_at"]
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z", pushed_at):
            return unknown
        pushed = datetime.fromisoformat(pushed_at.replace("Z", "+00:00"))
        if pushed > now:
            return unknown
    except Exception:
        return unknown
    days = (now - pushed).days
    archived = metadata["archived"]
    if archived:
        status, score, eligibility = "NECROTIC", 0, 10000
    elif days >= 180:
        status, score, eligibility = "DORMANT", 50, 5000
    else:
        status, score, eligibility = "VITAL", 100, 0
    return {
        "activity_source": source,
        "last_activity_at": pushed_at,
        "inactive_days": days,
        "archived": archived,
        "status": status,
        "motility_score": score,
        "clawback_bps": eligibility,
    }


class VitreousSentinel(gl.Contract):
    specimens: TreeMap[str, Specimen]
    protocol_ids: DynArray[str]

    def __init__(self):
        pass

    def _specimen(self, protocol_id: str) -> Specimen:
        if protocol_id not in self.specimens:
            raise gl.vm.UserError("EXPECTED: unknown specimen")
        return self.specimens[protocol_id]

    @gl.public.write
    def register_protocol(
        self, name: str, repo_url: str, docs_url: str, escrow_amount: str,
        dao_recipient: str, grant_scope: str,
    ) -> str:
        for value, key, limit in (
            (name, "name", 128),
            (escrow_amount, "escrow_amount", 128),
            (dao_recipient, "dao_recipient", 128),
            (grant_scope, "grant_scope", 2048),
        ):
            if not value.strip() or len(value) > limit:
                raise gl.vm.UserError("EXPECTED: invalid " + key)
        for url in (repo_url, docs_url):
            if (
                not url.startswith("https://")
                or len(url) > 512
                or any(char.isspace() for char in url)
                or not url[8:].split("/")[0].split("?")[0].split("#")[0]
            ):
                raise gl.vm.UserError("EXPECTED: source must be a public HTTPS URL")

        if not _github_repository(repo_url):
            raise gl.vm.UserError("EXPECTED: repository must be a public GitHub repository")

        protocol_id = f"VTR-{len(self.protocol_ids) + 1:02d}"
        self.specimens[protocol_id] = Specimen(
            protocol_id=protocol_id,
            name=name.strip(),
            repo_url=repo_url,
            docs_url=docs_url,
            escrow_amount=escrow_amount.strip(),
            dao_recipient=dao_recipient.strip(),
            grant_scope=grant_scope.strip(),
            status="PENDING",
            motility_score=u8(50),
            inactive_days=u64(0),
            last_activity_at="",
            activity_source="",
            clawback_bps=u64(0),
            clawback_executed=False,
            soft_rug_signal="",
            autopsy_summary=(
                "Specimen sealed in abyssal vault. Trigger GenVM Pulse Audit to verify "
                "live repository & documentation vitality."
            ),
            source_excerpt="",
            source_status="PENDING",
            submitter=str(gl.message.sender_address),
            last_auditor="",
            audit_runs=u64(0),
        )
        self.protocol_ids.append(protocol_id)
        return protocol_id

    @gl.public.write
    def audit_protocol(self, protocol_id: str) -> dict:
        specimen = self._specimen(protocol_id)
        if specimen.clawback_executed:
            raise gl.vm.UserError("EXPECTED: specimen clawback already recorded")
        repo = _github_repository(specimen.repo_url)
        now = datetime.fromisoformat(gl.message_raw["datetime"].replace("Z", "+00:00"))
        if now.tzinfo is None:
            now = now.replace(tzinfo=timezone.utc)

        def leader_fn():
            return _github_activity(repo, now)

        def validator_fn(leader_result) -> bool:
            return isinstance(leader_result, gl.vm.Return) and leader_result.calldata == leader_fn()

        result = gl.vm.run_nondet(leader_fn, validator_fn)
        status = result["status"]
        specimen.status = status
        specimen.motility_score = u8(result["motility_score"])
        specimen.inactive_days = u64(result["inactive_days"])
        specimen.last_activity_at = result["last_activity_at"]
        specimen.activity_source = result["activity_source"]
        specimen.clawback_bps = u64(result["clawback_bps"])
        specimen.soft_rug_signal = ""
        specimen.source_status = "UNKNOWN" if status == "UNKNOWN" else "REACHABLE"
        specimen.autopsy_summary = {
            "UNKNOWN": "GitHub activity could not be verified. No review eligibility was assigned.",
            "NECROTIC": "GitHub marks this repository as archived.",
            "DORMANT": "GitHub reports no push for at least 180 full days.",
            "VITAL": "GitHub reports a push within the last 180 full days.",
        }[status]
        specimen.source_excerpt = (
            f"GitHub pushed_at: {result['last_activity_at']} | archived: {result['archived']}"
            if status != "UNKNOWN" else ""
        )
        specimen.last_auditor = str(gl.message.sender_address)
        specimen.audit_runs = u64(specimen.audit_runs + 1)
        return specimen.record()

    @gl.public.write
    def execute_clawback(self, protocol_id: str) -> dict:
        specimen = self._specimen(protocol_id)
        if specimen.clawback_bps == 0:
            raise gl.vm.UserError("EXPECTED: specimen has no clawback eligibility")
        if specimen.clawback_executed:
            raise gl.vm.UserError("EXPECTED: specimen clawback already recorded")
        specimen.clawback_executed = True
        specimen.last_auditor = str(gl.message.sender_address)
        return specimen.record()

    @gl.public.view
    def get_protocol(self, protocol_id: str) -> dict:
        return self._specimen(protocol_id).record()

    @gl.public.view
    def list_protocols(self) -> list[dict]:
        return [self.specimens[key].record() for key in self.protocol_ids]

    @gl.public.view
    def get_vault_stats(self) -> dict:
        stats = {
            "total_protocols": len(self.protocol_ids),
            "total_audits": 0,
            "vital_count": 0,
            "dormant_count": 0,
            "necrotic_count": 0,
            "pending_count": 0,
            "unknown_count": 0,
            "clawbacks_executed": 0,
        }
        for protocol_id in self.protocol_ids:
            specimen = self.specimens[protocol_id]
            stats[specimen.status.lower() + "_count"] += 1
            stats["total_audits"] += int(specimen.audit_runs)
            stats["clawbacks_executed"] += int(specimen.clawback_executed)
        return stats
