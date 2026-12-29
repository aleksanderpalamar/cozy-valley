import json
import os
import re
import sys
from pathlib import Path

from ci.changes import git
from ci.config import CONFIG

TAG = re.compile(r"v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))")


def tag_version(tag):
    match = TAG.fullmatch(tag)
    return match[1] if match else None


def manifest_versions(root):
    package = json.loads((root / "package.json").read_text())
    lock = json.loads((root / "package-lock.json").read_text())
    return {
        "package.json": package["version"],
        "package-lock.json": lock["version"],
        "package-lock.json (raiz)": lock["packages"][""]["version"],
    }


def problems(tag, versions, is_on_branch):
    version = tag_version(tag)
    if version is None:
        return [f"A tag {tag!r} não segue o formato vX.Y.Z."]
    found = [
        f"{path} está em {current}, mas a tag pede {version}."
        for path, current in versions.items() if current != version
    ]
    if not is_on_branch:
        found.append(f"O commit da tag não está na {CONFIG.branch}.")
    return found


def on_branch():
    head = git("rev-parse", "HEAD").strip()
    return git("merge-base", "HEAD", f"origin/{CONFIG.branch}").strip() == head


def main():
    tag = os.environ.get("RELEASE_TAG", "")
    found = problems(tag, manifest_versions(Path.cwd()), on_branch())
    if found:
        print("\n".join(found), file=sys.stderr)
        return 1
    print(f"Tag {tag} pronta para publicar.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
