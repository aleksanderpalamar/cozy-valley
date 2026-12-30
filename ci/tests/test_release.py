import tempfile
import unittest
from pathlib import Path

from ci.release import has_notes, notes_path, problems, tag_version


class ReleaseTest(unittest.TestCase):
    def test_tag_must_be_a_plain_semantic_version(self):
        self.assertEqual(tag_version("v0.58.0"), "0.58.0")
        for tag in ("0.58.0", "v0.58", "v0.58.0-1", "v00.58.0", "v0.58.0\n", ""):
            self.assertIsNone(tag_version(tag), tag)

    def test_matching_manifests_on_the_main_branch_are_accepted(self):
        self.assertEqual(problems("v0.58.0", {"package.json": "0.58.0"}, True), [])

    def test_each_divergent_manifest_is_reported(self):
        versions = {"package.json": "0.58.0", "package-lock.json": "0.57.1"}
        found = problems("v0.58.0", versions, True)
        self.assertEqual(len(found), 1)
        self.assertIn("package-lock.json", found[0])

    def test_commit_outside_the_main_branch_is_refused(self):
        self.assertEqual(len(problems("v0.58.0", {"package.json": "0.58.0"}, False)), 1)

    def test_release_without_notes_is_refused(self):
        found = problems("v0.58.0", {"package.json": "0.58.0"}, True, False)
        self.assertEqual(len(found), 1)
        self.assertIn("docs/versoes/0.58.0.md", found[0])

    def test_notes_must_name_their_own_version(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            path = notes_path(root, "0.58.0")
            path.parent.mkdir(parents=True)
            self.assertFalse(has_notes(root, "0.58.0"))
            path.write_text("# Cozy Valley v0.57.0\n")
            self.assertFalse(has_notes(root, "0.58.0"))
            path.write_text("# Cozy Valley v0.58.0\n\nResumo.\n")
            self.assertTrue(has_notes(root, "0.58.0"))
