import hashlib
import tarfile
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

AGENT = "cozy-valley-release"
TIMEOUT = 30
WAIT_LIMIT = 20 * 60
WAIT_STEP = 20
WORKERS = 8
SHELL = "index.html"
CHANGED_BY_HOST = frozenset({"robots.txt"})


class ProductionError(Exception):
    pass


def fetch(address):
    request = urllib.request.Request(address, headers={"User-Agent": AGENT, "Cache-Control": "no-cache"})
    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        return response.read()


def order(version):
    try:
        return tuple(map(int, version.split(".")))
    except ValueError:
        return ()


def live_version(site, get=fetch):
    try:
        return get(f"{site}/VERSION").decode("ascii", "replace").strip()
    except (OSError, urllib.error.URLError):
        return ""


def wait_for(site, version, get=fetch, pause=time.sleep, clock=time.monotonic):
    limit = clock() + WAIT_LIMIT
    while True:
        live = live_version(site, get)
        if order(live) >= order(version):
            return live
        if clock() >= limit:
            raise ProductionError(f"A versão {version} não chegou à produção; no ar está {live or 'nenhuma'}.")
        pause(WAIT_STEP)


def package_digests(package):
    with tarfile.open(package) as archive:
        return {
            member.name.removeprefix("./"): hashlib.sha256(archive.extractfile(member).read()).hexdigest()
            for member in archive if member.isfile()
        }


def differences(site, digests, get=fetch):
    def differs(path):
        address = f"{site}/" if path == SHELL else f"{site}/{path}"
        try:
            return hashlib.sha256(get(address)).hexdigest() != digests[path]
        except (OSError, urllib.error.URLError):
            return True

    paths = sorted(set(digests) - CHANGED_BY_HOST)
    with ThreadPoolExecutor(WORKERS) as pool:
        return [path for path, is_different in zip(paths, pool.map(differs, paths)) if is_different]
