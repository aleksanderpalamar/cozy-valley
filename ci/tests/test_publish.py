import json
import tempfile
import unittest
from pathlib import Path

from ci.publish import PublishError, digest, is_newest, publish

TAG = "v0.59.0"


class FakeGitHub:
    def __init__(self, releases=(), assets=()):
        self.releases = [dict(isPrerelease=False, **release) for release in releases]
        self.assets = [{"name": name, "digest": value} for name, value in assets]
        self.calls = []

    def __call__(self, *options):
        if options[:2] == ("release", "list"):
            return json.dumps(self.releases)
        if options[:2] == ("release", "view"):
            return json.dumps({"assets": self.assets})
        self.calls.append(options)
        return ""

    def actions(self):
        return [call[1] for call in self.calls]


def release(tag, draft=False):
    return {"tagName": tag, "isDraft": draft}


class PublishTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.files = [Path(folder.name, name) for name in ("jogo.tar.gz", "VERSION")]
        for path in self.files:
            path.write_text(path.name)
        self.sent = [(path.name, digest(path)) for path in self.files]

    def test_new_release_starts_as_draft_and_is_published_after_the_upload(self):
        github = FakeGitHub()
        publish(TAG, self.files, github)
        self.assertEqual(github.actions(), ["create", "upload", "edit"])
        self.assertIn("--draft", github.calls[0])
        self.assertIn("docs/versoes/0.59.0.md", github.calls[0])
        self.assertIn("--draft=false", github.calls[-1])

    def test_interrupted_draft_resumes_without_sending_equal_files(self):
        github = FakeGitHub([release(TAG, draft=True)], self.sent)
        publish(TAG, self.files, github)
        self.assertEqual(github.actions(), ["edit"])

    def test_partial_draft_receives_only_what_is_missing(self):
        github = FakeGitHub([release(TAG, draft=True)], self.sent[:1])
        publish(TAG, self.files, github)
        self.assertEqual(github.actions(), ["upload", "edit"])
        self.assertNotIn(str(self.files[0]), github.calls[0])
        self.assertIn(str(self.files[1]), github.calls[0])

    def test_different_file_is_replaced_only_in_a_draft(self):
        changed = [("VERSION", "sha256:outro")]
        draft = FakeGitHub([release(TAG, draft=True)], changed)
        publish(TAG, self.files, draft)
        self.assertIn("--clobber", draft.calls[0])
        published = FakeGitHub([release(TAG)], changed)
        with self.assertRaises(PublishError):
            publish(TAG, self.files, published)
        self.assertEqual(published.calls, [])

    def test_release_created_on_the_site_receives_the_files(self):
        github = FakeGitHub([release(TAG)])
        publish(TAG, self.files, github)
        self.assertEqual(github.actions(), ["upload", "edit"])
        self.assertNotIn("--clobber", github.calls[0])

    def test_older_version_never_becomes_the_latest(self):
        github = FakeGitHub([release("v0.60.0"), release(TAG, draft=True)])
        publish(TAG, self.files, github)
        self.assertIn("--latest=false", github.calls[-1])

    def test_newest_compares_numbers_and_ignores_what_is_not_public(self):
        self.assertTrue(is_newest("v0.10.0", [release("v0.9.0")]))
        self.assertFalse(is_newest("v0.9.0", [release("v0.10.0")]))
        self.assertTrue(is_newest(TAG, [release("v1.0.0", draft=True), release("teste")]))
        self.assertTrue(is_newest(TAG, [dict(release("v1.0.0"), isPrerelease=True)]))
