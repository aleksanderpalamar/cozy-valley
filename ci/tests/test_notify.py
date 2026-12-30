import tempfile
import unittest
import urllib.error
from types import SimpleNamespace

from ci.notify import NotifyError, announce, is_stable, notify, pipeline_proof
from ci.production import ProductionError
from ci.tests.test_production import FILES, SITE, pack

TAG = "v0.10.0"


class NotifyTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.package = pack(folder.name, FILES)
        self.calls = []

    def run_notify(self, tag=TAG, stable=True, live="0.10.0", different=()):
        def wait(_site, _version):
            if live is None:
                raise ProductionError("não chegou")
            return live

        def call(site, prove):
            self.calls.append((site, prove()))
            return {"sent": 2}

        return notify(tag, self.package, SITE, lambda: "prova", lambda _: stable, wait, lambda *_: list(different), call)

    def test_confirmed_deploy_announces_once(self):
        self.assertIn('"sent": 2', self.run_notify())
        self.assertEqual(self.calls, [(SITE, "prova")])

    def test_failed_deploy_never_announces(self):
        with self.assertRaises(ProductionError):
            self.run_notify(live=None)
        with self.assertRaisesRegex(ProductionError, "sw.js"):
            self.run_notify(different=["sw.js"])
        self.assertEqual(self.calls, [])

    def test_preliminary_or_superseded_versions_are_silent(self):
        for options in ({"tag": "v0.10.0-rc1"}, {"stable": False}, {"live": "0.11.0"}):
            self.assertIn("nenhum aviso", self.run_notify(**options))
        self.assertEqual(self.calls, [])

    def test_stable_means_neither_draft_nor_prerelease(self):
        def github(output, code=0):
            return lambda *_, **__: SimpleNamespace(returncode=code, stdout=output)

        self.assertTrue(is_stable(TAG, github('{"isDraft": false, "isPrerelease": false}')))
        self.assertFalse(is_stable(TAG, github('{"isDraft": false, "isPrerelease": true}')))
        self.assertFalse(is_stable(TAG, github('{"isDraft": true, "isPrerelease": false}')))
        with self.assertRaises(NotifyError):
            is_stable(TAG, github("", 1))

    def test_proof_is_asked_for_the_site(self):
        requests = []
        environment = {"ACTIONS_ID_TOKEN_REQUEST_URL": "https://id.test/?v=1", "ACTIONS_ID_TOKEN_REQUEST_TOKEN": "t"}
        value = pipeline_proof(SITE, environment, lambda request: requests.append(request) or {"value": "prova"})
        self.assertEqual(value, "prova")
        self.assertEqual(requests[0].full_url, "https://id.test/?v=1&audience=https%3A%2F%2Fjogo.test")

    def test_unstable_service_is_retried_with_a_new_proof(self):
        proofs = iter(["um", "dois", "tres"])
        failures = [urllib.error.HTTPError(SITE, 502, "", {}, None), OSError()]
        sent = []

        def send(request):
            sent.append(request.get_header("Authorization"))
            if failures:
                raise failures.pop(0)
            return {"result": "enviado"}

        self.assertEqual(announce(SITE, lambda: next(proofs), send, lambda _: None), {"result": "enviado"})
        self.assertEqual(sent, ["Bearer um", "Bearer dois", "Bearer tres"])

    def test_service_that_keeps_failing_fails_the_job_without_leaking_the_proof(self):
        def send(_request):
            raise urllib.error.HTTPError(SITE, 403, "", {}, None)

        with self.assertRaises(NotifyError) as raised:
            announce(SITE, lambda: "prova-secreta", send, lambda _: None)
        self.assertIn("403", str(raised.exception))
        self.assertNotIn("prova-secreta", str(raised.exception))
