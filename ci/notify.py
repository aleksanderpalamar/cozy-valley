import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from ci.production import AGENT, ProductionError, differences, package_digests, wait_for
from ci.release import tag_version

PACKAGE = "cozy-valley.tar.gz"
ATTEMPTS = 4
RETRY_STEP = 30
TIMEOUT = 110


class NotifyError(Exception):
    pass


def site_address(root):
    return json.loads((root / "package.json").read_text())["homepage"].rstrip("/")


def is_stable(tag, run=subprocess.run):
    result = run(["gh", "release", "view", tag, "--json", "isDraft,isPrerelease"],
                 capture_output=True, text=True, check=False)
    if result.returncode != 0:
        raise NotifyError(f"Não encontrei a release {tag}.")
    release = json.loads(result.stdout)
    return not release["isDraft"] and not release["isPrerelease"]


def open_json(request):
    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        return json.load(response)


def pipeline_proof(audience, environment, send=open_json):
    address = f"{environment['ACTIONS_ID_TOKEN_REQUEST_URL']}&{urllib.parse.urlencode({'audience': audience})}"
    headers = {"Authorization": f"Bearer {environment['ACTIONS_ID_TOKEN_REQUEST_TOKEN']}"}
    return send(urllib.request.Request(address, headers=headers))["value"]


def announce(site, prove, send=open_json, pause=time.sleep):
    problem = None
    for attempt in range(ATTEMPTS):
        if attempt > 0:
            pause(RETRY_STEP)
        headers = {"Authorization": f"Bearer {prove()}", "User-Agent": AGENT}
        request = urllib.request.Request(f"{site}/api/avisos/versoes", data=b"", headers=headers, method="POST")
        try:
            return send(request)
        except urllib.error.HTTPError as error:
            problem = f"HTTP {error.code}"
            error.close()
        except (OSError, ValueError) as error:
            problem = type(error).__name__
    raise NotifyError(f"O serviço de avisos não concluiu o envio ({problem}).")


def notify(tag, package, site, prove, stable=is_stable, wait=wait_for, compare=differences, call=announce):
    version = tag_version(tag)
    if version is None or not stable(tag):
        return f"{tag} não é uma release estável: nenhum aviso enviado."
    live = wait(site, version)
    if live != version:
        return f"A versão {live}, mais nova, já está no ar: nenhum aviso enviado para {tag}."
    different = compare(site, package_digests(package))
    if different:
        raise ProductionError(f"A produção difere do pacote em: {', '.join(different[:10])}.")
    summary = call(site, prove)
    return f"Aviso de {tag}: {json.dumps(summary, ensure_ascii=False)}"


def main(folder):
    site = site_address(Path.cwd())
    try:
        print(notify(os.environ["TAG"], Path(folder, PACKAGE), site, lambda: pipeline_proof(site, os.environ)))
    except (NotifyError, ProductionError) as error:
        print(error, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
