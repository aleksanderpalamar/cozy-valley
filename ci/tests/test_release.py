import unittest

from ci.release import problems, tag_version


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
