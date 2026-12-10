"""Stage, verify and separately switch the authorized Mecca Hotel release.

Password is accepted through hidden stdin. No credentials leave the VPS or enter
source control. The existing data service and the old app remain in place.
"""
from __future__ import annotations

import argparse
import base64
import getpass
import hashlib
import json
from pathlib import Path
import re
import shlex
import subprocess
import sys
import tarfile

import paramiko

HOST = "212.85.24.238"
HOST_KEY = "AAAAC3NzaC1lZDI1NTE5AAAAIBHq9f9To7eU9twOAwXtTLTX1tPSv29Ld3qqAjphSEGE"
BASE = "/var/www/makka-hotel-2"


def validate_archive(archive: Path, revision: str, repository: Path | None = None) -> tuple[str, str]:
    """Accept only a complete git archive of the explicitly selected commit."""
    repository = repository or Path(__file__).resolve().parent.parent
    resolved = subprocess.check_output(
        ["git", "-C", str(repository), "rev-parse", f"{revision}^{{commit}}"], text=True,
    ).strip()
    with tarfile.open(archive, "r:gz") as bundle:
        if bundle.pax_headers.get("comment") != resolved:
            raise ValueError("Source archive does not identify the selected git commit. Use git archive --format=tar.gz without a prefix.")
        names = {item.name.rstrip("/") for item in bundle.getmembers()}
        if not {"web/package.json", "web/package-lock.json", "compose.yaml"}.issubset(names):
            raise ValueError("Source archive is incomplete or has a path prefix.")
        forbidden = {".env", ".env.production", "web/.env", "web/.env.production", "web/node_modules", "web/.next", ".git"}
        runtime_env = any(Path(name).name.startswith(".env") and Path(name).name not in {".env.example", ".env.docker.example"} for name in names)
        if runtime_env or names.intersection(forbidden) or any(name.startswith(("web/node_modules/", "web/.next/", ".git/")) for name in names):
            raise ValueError("Source archive contains runtime files or credentials.")
    with archive.open("rb") as handle:
        digest = hashlib.file_digest(handle, "sha256").hexdigest()
    return resolved, digest


def connect() -> paramiko.SSHClient:
    client = paramiko.SSHClient()
    client.get_host_keys().add(HOST, "ssh-ed25519", paramiko.Ed25519Key(data=base64.b64decode(HOST_KEY)))
    client.set_missing_host_key_policy(paramiko.RejectPolicy())
    password = getpass.getpass("Authorized VPS password: ")
    client.connect(HOST, username="root", password=password, look_for_keys=False, allow_agent=False, timeout=25)
    return client


def remote(client: paramiko.SSHClient, code: str, *, timeout: int = 1200):
    command = "python3 - <<'MECCA_RELEASE_PY'\n" + code + "\nMECCA_RELEASE_PY"
    _, stdout, stderr = client.exec_command(command, timeout=timeout)
    # Never echo secret-bearing commands or process environments.
    while not stdout.channel.exit_status_ready():
        if stdout.channel.recv_ready():
            sys.stdout.write(stdout.channel.recv(65536).decode("utf-8", "replace"))
            sys.stdout.flush()
        if stdout.channel.recv_stderr_ready():
            sys.stderr.write(stdout.channel.recv_stderr(65536).decode("utf-8", "replace"))
            sys.stderr.flush()
        import time
        time.sleep(0.2)
    sys.stdout.write(stdout.read().decode("utf-8", "replace"))
    sys.stderr.write(stderr.read().decode("utf-8", "replace"))
    status = stdout.channel.recv_exit_status()
    if status:
        raise SystemExit(status)


COMMON = r'''
import datetime, json, os, pathlib, subprocess, urllib.request
base = pathlib.Path("/var/www/makka-hotel-2")
def get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent":"Mecca-Release-Check (bot)", "Cache-Control":"no-cache"})
    with urllib.request.urlopen(req, timeout=15) as response:
        return json.load(response)
def overview(port):
    return {"visitors":get_json(f"http://127.0.0.1:{port}/api/visitors"), "downloads":get_json(f"http://127.0.0.1:{port}/api/downloads/profile")}
def check_totals():
    old = overview(3003)
    new = overview(3038)
    for group,key in [("visitors","viewEvents"),("visitors","uniqueVisitors"),("downloads","downloadEvents"),("downloads","uniqueDownloaders")]:
        assert new[group][key] >= old[group][key], f"Metric continuity failed: {group}/{key}"
    print(json.dumps({"legacy":old,"new":new}), flush=True)
    return {"legacy":old,"new":new}
'''


def stage(client: paramiko.SSHClient, archive: Path, revision: str, archive_digest: str):
    _, stdout, stderr = client.exec_command(f"install -d -m 755 {shlex.quote(BASE)}/releases {shlex.quote(BASE)}/backups")
    if stdout.channel.recv_exit_status():
        raise RuntimeError(stderr.read().decode())
    target_archive = f"{BASE}/incoming-{revision}.tar.gz"
    sftp = client.open_sftp()
    sftp.put(str(archive), target_archive)
    sftp.close()
    code = COMMON + f"\nrevision = {revision!r}\narchive_digest = {archive_digest!r}\n" + r'''
import hashlib, socket, tarfile, time
from urllib.parse import unquote, urlparse
assert base.resolve() == base and not base.is_symlink(), "Unexpected deployment base path"
(base / "backups").chmod(0o700)
# Fail before stopping or replacing anything if a different app owns port 3038.
with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
    try:
        probe.bind(("127.0.0.1", 3038))
    except OSError:
        existing = subprocess.run(["docker","inspect","makka-hotel-2-web-1"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        assert existing.returncode == 0, "Port 3038 is occupied by an unrelated service"
        details = json.loads(existing.stdout)[0]
        labels = details["Config"].get("Labels") or {}
        bindings = details["NetworkSettings"].get("Ports") or {}
        assert labels.get("com.docker.compose.project") == "makka-hotel-2" and labels.get("com.docker.compose.service") == "web", "Unexpected existing container ownership"
        assert any(binding.get("HostPort") == "3038" and binding.get("HostIp") == "127.0.0.1" for binding in (bindings.get("3000/tcp") or [])), "Unexpected existing container port"
archive = base / f"incoming-{revision}.tar.gz"
with archive.open("rb") as handle:
    assert hashlib.file_digest(handle, "sha256").hexdigest() == archive_digest, "Archive checksum mismatch after upload"
release = base / "releases" / revision
assert release.parent == base / "releases"
release.mkdir(parents=True, exist_ok=True)
if (base / "current").is_symlink() and (base / "current").resolve() == release:
    raise RuntimeError("This revision is already running; use verify rather than restaging it.")
with tarfile.open(archive, "r:gz") as bundle:
    assert bundle.pax_headers.get("comment") == revision, "Remote source revision mismatch"
    for item in bundle.getmembers():
        destination = (release / item.name).resolve()
        if not destination.is_relative_to(release.resolve()) or item.issym() or item.islnk() or item.isdev():
            raise RuntimeError("Unsafe source-archive entry")
    bundle.extractall(release, filter="data")
assert (release / "web/package.json").is_file() and (release / "compose.yaml").is_file()
original = json.loads(subprocess.check_output(["docker","inspect","makka-hotel-app-1"]))[0]
env = dict(value.split("=",1) for value in original["Config"]["Env"] if "=" in value)
needed = {key:value for key,value in env.items() if key.startswith("VISITOR_")}
assert needed.get("VISITOR_API_URL") == "http://visitor-api:3000", "Unexpected existing metrics service"
assert needed.get("VISITOR_ID_HASH_SECRET") or needed.get("VISITOR_IP_HASH_SECRET"), "Legacy identity secret absent"
for key,value in needed.items():
    assert "\n" not in value and "\r" not in value, "Unsupported multiline runtime value"
    assert "'" not in value, "Runtime value needs manual dotenv quoting"
env_path = release / ".env.production"
descriptor = os.open(env_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
os.fchmod(descriptor, 0o600)
with os.fdopen(descriptor, "w") as handle:
    handle.write("\n".join(f"{key}='{value}'" for key,value in needed.items())+"\n")
stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
backup = base / "backups" / f"makka-hotel-before-{stamp}.dump"
# The host has multiple PostgreSQL clusters. Resolve the actual database port
# from the live PostgREST service rather than assuming the default cluster.
api = json.loads(subprocess.check_output(["docker","inspect","makka-hotel-visitor-api-1"]))[0]
api_env = dict(value.split("=",1) for value in api["Config"]["Env"] if "=" in value)
database = urlparse(api_env["PGRST_DB_URI"])
assert database.hostname == "host.docker.internal", "Unexpected metrics DB host; backup requires verified local host PostgreSQL"
database_name = unquote(database.path.lstrip("/"))
database_port = str(database.port or 5432)
assert database_name, "Metrics database name missing"
connection = ["--host=/var/run/postgresql", "--port="+database_port, "--dbname="+database_name]
peer_user = ["runuser", "-u", "postgres", "--"]
server_version = subprocess.check_output(peer_user+["psql",*connection,"-Atqc","SHOW server_version_num"], text=True).strip()
server_major = int(server_version) // 10000
pg_dump = pathlib.Path(f"/usr/lib/postgresql/{server_major}/bin/pg_dump")
assert pg_dump.is_file(), "Matching PostgreSQL backup tool not installed"
with os.fdopen(os.open(backup, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as handle:
    subprocess.run(peer_user+[str(pg_dump),*connection,"-Fc"], stdout=handle, check=True)
backup.chmod(0o600)
assert backup.stat().st_size > 0
baseline = overview(3003)
(base / "backups" / f"baseline-{stamp}.json").write_text(json.dumps(baseline, indent=2))
environment = dict(os.environ, MECCA_TAG=revision, MECCA_PORT="3038")
subprocess.run(["docker","compose","-f",str(release/"compose.yaml"),"build","web"], cwd=release, env=environment, check=True)
subprocess.run(["docker","compose","-f",str(release/"compose.yaml"),"up","-d","--no-build","web"], cwd=release, env=environment, check=True)
for attempt in range(45):
    try:
        health = get_json("http://127.0.0.1:3038/api/health")
        if health.get("status") == "ok" and health.get("metricsConfigured") and health.get("release") == revision:
            break
    except Exception:
        pass
    time.sleep(2)
else:
    raise RuntimeError("New app did not become healthy; public routing was not changed.")
totals = check_totals()
current = base / "current"
if current.exists() and not current.is_symlink():
    raise RuntimeError("Current path is unexpectedly not a symlink")
temporary = base / "current-next"
if temporary.is_symlink():
    temporary.unlink()
temporary.symlink_to(release, target_is_directory=True)
temporary.replace(current)
result = {"revision":revision,"archiveSha256":archive_digest,"release":str(release),"backup":str(backup),"database":{"name":database_name,"port":int(database_port),"serverMajor":server_major},"domainSwitched":False,"totals":totals}
(base / "release-state.json").write_text(json.dumps(result,indent=2))
print(json.dumps({"status":"staged","revision":revision,"metricsPreserved":True,"domainSwitched":False}),flush=True)
'''
    remote(client, code)


def switch(client: paramiko.SSHClient):
    code = COMMON + r'''
assert (base / "current").is_symlink(), "Stage the release first"
state_path = base / "release-state.json"
state = json.loads(state_path.read_text())
health = get_json("http://127.0.0.1:3038/api/health")
assert health.get("status") == "ok" and health.get("metricsConfigured")
assert health.get("release") == state["revision"], "Running source differs from validated release"
check_totals()
config = pathlib.Path("/etc/nginx/sites-enabled/makka-hotel-review").resolve(strict=True)
assert config.is_relative_to(pathlib.Path("/etc/nginx"))
original = config.read_text()
backup = base / "backups/nginx-before-domain-switch.conf"
if "proxy_pass http://127.0.0.1:3038;" in original and "proxy_pass http://127.0.0.1:3003;" not in original:
    print("Domain already serves new app; no routing change required.")
else:
    assert "mecca-hotel.com" in original and "proxy_pass http://127.0.0.1:3003;" in original
    if not backup.exists():
        backup.write_text(original)
        backup.chmod(0o600)
    updated = original.replace("proxy_pass http://127.0.0.1:3003;","proxy_pass http://127.0.0.1:3038;")
    try:
        config.write_text(updated)
        subprocess.run(["nginx","-t"], check=True)
        subprocess.run(["systemctl","reload","nginx"], check=True)
    except Exception:
        config.write_text(original)
        subprocess.run(["nginx","-t"], check=True)
        subprocess.run(["systemctl","reload","nginx"], check=True)
        raise
state["domainSwitched"] = True
state_path.write_text(json.dumps(state,indent=2))
print(json.dumps({"status":"domain-switched","domain":"mecca-hotel.com","oldAppRetained":True}),flush=True)
'''
    remote(client, code)


def rollback(client: paramiko.SSHClient):
    code = COMMON + r'''
backup = base / "backups/nginx-before-domain-switch.conf"
assert backup.exists()
config = pathlib.Path("/etc/nginx/sites-enabled/makka-hotel-review").resolve(strict=True)
assert config.is_relative_to(pathlib.Path("/etc/nginx"))
current = config.read_text()
try:
    config.write_text(backup.read_text())
    subprocess.run(["nginx","-t"], check=True)
    subprocess.run(["systemctl","reload","nginx"], check=True)
except Exception:
    config.write_text(current)
    subprocess.run(["nginx","-t"], check=True)
    subprocess.run(["systemctl","reload","nginx"], check=True)
    raise
print("Public domain restored to the retained legacy app; shared metrics remain intact.")
'''
    remote(client, code)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["stage","verify","switch","rollback"])
    parser.add_argument("--archive", type=Path)
    parser.add_argument("--revision")
    args = parser.parse_args()
    if args.action == "stage":
        if not args.archive or not args.archive.is_file() or not args.revision or not re.fullmatch(r"[a-f0-9]{7,40}",args.revision):
            parser.error("stage requires an existing archive and a 7–40 digit hexadecimal commit revision")
        args.revision, archive_digest = validate_archive(args.archive, args.revision)
    client = connect()
    try:
        if args.action == "stage":
            stage(client,args.archive,args.revision,archive_digest)
        elif args.action == "switch":
            switch(client)
        elif args.action == "rollback":
            rollback(client)
        else:
            remote(client, COMMON + "\nprint(json.dumps(get_json('http://127.0.0.1:3038/api/health')))\ncheck_totals()")
    finally:
        client.close()


if __name__ == "__main__":
    main()
