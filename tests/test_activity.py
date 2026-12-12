"""Contract policy tests with a stubbed GenLayer runtime."""
from datetime import datetime, timezone
import importlib.util
import json
from pathlib import Path
import sys
from types import ModuleType, SimpleNamespace
import unittest
from unittest.mock import patch

sdk = ModuleType("genlayer")
sdk.allow_storage = lambda cls: cls
sdk.u8 = sdk.u64 = int
sdk.TreeMap = dict
sdk.DynArray = list
sdk.gl = SimpleNamespace(Contract=object, public=SimpleNamespace(write=lambda f: f, view=lambda f: f))
spec = importlib.util.spec_from_file_location(
    "vitreous_sentinel", Path(__file__).resolve().parents[1] / "contracts/vitreous_sentinel.py"
)
contract = importlib.util.module_from_spec(spec)
with patch.dict(sys.modules, {"genlayer": sdk}):
    spec.loader.exec_module(contract)

NOW = datetime(2026, 12, 12, tzinfo=timezone.utc)


class ActivityTests(unittest.TestCase):
    def evaluate(self, pushed_at="2026-12-01T00:00:00Z", archived=False, name="sample/project"):
        body = json.dumps({"full_name": name, "archived": archived, "pushed_at": pushed_at})
        get = unittest.mock.Mock(return_value=SimpleNamespace(body=body.encode()))
        sdk.gl.nondet = SimpleNamespace(web=SimpleNamespace(get=get))
        result = contract._github_activity("sample/project", NOW)
        get.assert_called_once_with("https://api.github.com/repos/sample/project")
        return result

    def test_canonical_source_and_timestamp(self):
        self.assertEqual(contract._github_repository("https://raw.githubusercontent.com/Sample/Project/main/README.md"), "sample/project")
        self.assertEqual(contract._github_repository("https://github.com.evil.com/sample/project"), "")
        result = self.evaluate()
        self.assertEqual((result["status"], result["inactive_days"], result["clawback_bps"]), ("VITAL", 11, 0))

    def test_old_push_and_archived_are_distinct(self):
        self.assertEqual(self.evaluate(pushed_at="2026-06-15T00:00:00Z")["inactive_days"], 180)
        self.assertEqual(self.evaluate(pushed_at="2026-06-15T00:00:00Z")["status"], "DORMANT")
        self.assertEqual(self.evaluate(pushed_at="2026-06-15T00:00:01Z")["status"], "VITAL")
        self.assertEqual(self.evaluate(archived=True)["status"], "NECROTIC")

    def test_invalid_evidence_never_assigns_eligibility(self):
        for result in (self.evaluate(pushed_at=None), self.evaluate(pushed_at="2026-12-13T00:00:00Z"),
                       self.evaluate(name="wrong/project"), self.evaluate(archived="true")):
            self.assertEqual((result["status"], result["last_activity_at"], result["clawback_bps"]),
                             ("UNKNOWN", "", 0))
        sdk.gl.nondet.web.get.side_effect = RuntimeError("source unavailable")
        self.assertEqual(contract._github_activity("sample/project", NOW)["status"], "UNKNOWN")

    def test_independent_validation_rejects_different_timestamp(self):
        class Return:
            def __init__(self, value):
                self.calldata = value

        def run_nondet(leader, validator):
            result = leader()
            self.assertTrue(validator(Return(result)))
            self.assertFalse(validator(Return(dict(result, last_activity_at="2026-12-02T00:00:00Z"))))
            return result

        self.evaluate()
        sdk.gl.nondet.web.get.reset_mock()
        sdk.gl.message = SimpleNamespace(sender_address="reviewer")
        sdk.gl.message_raw = {"datetime": NOW.isoformat()}
        sdk.gl.vm = SimpleNamespace(Return=Return, run_nondet=run_nondet, UserError=ValueError)
        sentinel = contract.VitreousSentinel()
        sentinel.specimens, sentinel.protocol_ids = {}, []
        item = sentinel.register_protocol("Sample", "https://github.com/sample/project",
                                          "https://github.com/sample/project", "0 GEN", "reviewer", "Maintenance")
        self.assertIsNone(sentinel.get_protocol(item)["inactive_days"])
        self.assertEqual(sentinel.audit_protocol(item)["inactive_days"], 11)
        self.assertEqual(sdk.gl.nondet.web.get.call_count, 3)
        with self.assertRaises(ValueError):
            sentinel.execute_clawback(item)

    def test_archived_decision_is_recorded_once(self):
        sdk.gl.message = SimpleNamespace(sender_address="reviewer")
        sdk.gl.vm = SimpleNamespace(UserError=ValueError)
        sentinel = contract.VitreousSentinel()
        sentinel.specimens, sentinel.protocol_ids = {}, []
        item = sentinel.register_protocol("Archive", "https://github.com/sample/project",
                                          "https://github.com/sample/project", "0 GEN", "reviewer", "Maintenance")
        sentinel.specimens[item].clawback_bps = 10000
        self.assertTrue(sentinel.execute_clawback(item)["clawback_executed"])
        self.assertEqual(sentinel.get_vault_stats()["clawbacks_executed"], 1)
        with self.assertRaisesRegex(ValueError, "already recorded"):
            sentinel.execute_clawback(item)
