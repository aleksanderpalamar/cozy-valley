import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

from ci.release import notes_path, tag_version

LIST_LIMIT = "1000"


class PublishError(Exception):
    pass


def run_gh(*options):
    result = subprocess.run(["gh", *options], capture_output=True, text=True)
    if result.returncode != 0:
        raise PublishError(f"gh {' '.join(options[:2])} falhou: {result.stderr.strip()}")
    return result.stdout


def digest(path):
    return f"sha256:{hashlib.sha256(path.read_bytes()).hexdigest()}"


def order(tag):
    version = tag_version(tag)
    return tuple(map(int, version.split("."))) if version else None


def is_newest(tag, releases):
    public = [
        order(release["tagName"]) for release in releases
        if not release["isDraft"] and not release.get("isPrerelease")
    ]
    return all(order(tag) >= other for other in public if other is not None)


def pending_files(files, assets, is_draft):
    sent = {asset["name"]: asset["digest"] for asset in assets}
    pending = [path for path in files if sent.get(path.name) != digest(path)]
    replaced = [path.name for path in pending if path.name in sent]
    if replaced and not is_draft:
        raise PublishError(f"Arquivos já publicados não são substituídos: {', '.join(replaced)}.")
    return pending


def publish(tag, files, gh=run_gh):
    releases = json.loads(
        gh("release", "list", "--limit", LIST_LIMIT, "--json", "tagName,isDraft,isPrerelease")
    )
    current = next((release for release in releases if release["tagName"] == tag), None)
    if current is None:
        gh("release", "create", tag, "--verify-tag", "--draft",
           "--title", f"Cozy Valley {tag}", "--notes-file", str(notes_path(Path(), tag_version(tag))))
    is_draft = current is None or current["isDraft"]
    assets = json.loads(gh("release", "view", tag, "--json", "assets"))["assets"]
    pending = pending_files(files, assets, is_draft)
    if pending:
        overwrite = ["--clobber"] if is_draft else []
        gh("release", "upload", tag, *map(str, pending), *overwrite)
    latest = str(is_newest(tag, releases)).lower()
    gh("release", "edit", tag, "--draft=false", f"--latest={latest}")


def main(folder):
    tag = os.environ["TAG"]
    try:
        publish(tag, sorted(path for path in Path(folder).iterdir() if path.is_file()))
    except PublishError as error:
        print(error, file=sys.stderr)
        return 1
    print(f"Release {tag} publicada.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
