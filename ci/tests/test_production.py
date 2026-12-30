import hashlib
import io
import tarfile
import tempfile
import unittest
from pathlib import Path

from ci.production import ProductionError, differences, live_version, package_digests, wait_for

SITE = "https://jogo.test"
FILES = {"index.html": b"<html>", "sw.js": b"sw", "assets/a.png": b"a", "robots.txt": b"r"}


def pack(folder, files):
    path = Path(folder, "jogo.tar.gz")
    with tarfile.open(path, "w:gz") as archive:
        for name, content in files.items():
            member = tarfile.TarInfo(f"./{name}")
            member.size = len(content)
            archive.addfile(member, io.BytesIO(content))
    return path


class Site:
    def __init__(self, files):
        self.files = {f"{SITE}/{'' if name == 'index.html' else name}": content for name, content in files.items()}

    def __call__(self, address):
        if address not in self.files:
            raise OSError("404")
        return self.files[address]


class ProductionTest(unittest.TestCase):
    def test_waits_until_the_version_is_live(self):
        answers = iter(["0.9.0", "", "0.10.0"])
        pauses = []
        live = wait_for(SITE, "0.10.0", lambda _: next(answers).encode(), pauses.append, lambda: 0)
        self.assertEqual((live, len(pauses)), ("0.10.0", 2))

    def test_a_deploy_that_never_arrives_is_a_failure(self):
        times = iter([0, 600, 1300])
        with self.assertRaisesRegex(ProductionError, "0.9.0"):
            wait_for(SITE, "0.10.0", lambda _: b"0.9.0", lambda _: None, lambda: next(times))

    def test_a_newer_live_version_ends_the_wait(self):
        self.assertEqual(wait_for(SITE, "0.10.0", lambda _: b"0.11.0\n", None, lambda: 0), "0.11.0")

    def test_unreachable_site_has_no_version(self):
        self.assertEqual(live_version(SITE, Site({})), "")

    def test_package_and_production_are_compared_file_by_file(self):
        with tempfile.TemporaryDirectory() as folder:
            digests = package_digests(pack(folder, FILES))
        self.assertEqual(digests["sw.js"], hashlib.sha256(b"sw").hexdigest())
        self.assertEqual(differences(SITE, digests, Site({**FILES, "robots.txt": b"outro"})), [])
        self.assertEqual(differences(SITE, digests, Site({**FILES, "sw.js": b"antigo"})), ["sw.js"])
        missing = {name: content for name, content in FILES.items() if name != "assets/a.png"}
        self.assertEqual(differences(SITE, digests, Site(missing)), ["assets/a.png"])
