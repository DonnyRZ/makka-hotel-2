# Production release and metrics continuity

The existing public domain is `mecca-hotel.com` (including `www.mecca-hotel.com`). It currently proxies to the legacy app on loopback port 3003. The new release lives in `/var/www/makka-hotel-2` and serves loopback port 3038. The old app is retained for rollback.

## Preserving accumulated views

The old app's metrics are already stored in the host PostgreSQL **17/main cluster on port 5433**, database `makka_hotel`, behind the existing `makka-hotel-visitor-api-1` PostgREST service on Docker network `makka-hotel_default`. Its URI hostname is `host.docker.internal`. The separate PostgreSQL 16/main cluster on the default port 5432 is not the Mecca metrics database. The new app joins the same external network and uses the same service. No database is initialized, dropped, or migrated by this release.

The deployment helper copies only existing `VISITOR_*` environment variables from the old app to a root-readable runtime environment file, preserving `VISITOR_IP_HASH_SECRET`. The browser cookie remains `mecca_visitor_id`, so existing anonymous browser identities remain stable.

Read-only baseline on 10 December 2026: 299 view events, 279 unique visitors, 9 profile-download events, 6 unique downloaders. These are live totals, not fixed seed values; subsequent legitimate traffic can increase them.

## API contract

- `GET /api/visitors`: existing real event totals and unique-browser totals. The user-facing views counter displays `viewEvents`.
- `POST /api/visitors`: same-origin visit registration. New browsers first receive an HttpOnly anonymous cookie with `identityPending: true`, then the client retries once to record the visit. Bots do not create events.
- `GET /api/downloads/profile`: download event/unique totals; `POST` records a legitimate profile download with the same cookie handshake.
- `GET /api/visitors/geography` and `GET /api/downloads/profile/geography`: aggregated geographic statistics.
- `GET /api/health`: app liveness and whether the metrics environment is configured.

API results are never cached. A missing/unavailable metrics service returns 503 rather than displaying a fabricated zero. Missing profile assets must remain Soonest; do not count a download when no document is provided.

## Release helper

`release.py` accepts a source archive and revision. Create the artifact with `git archive --format=tar.gz --output=<archive-path> <commit>` from the committed repository, without a prefix. The helper resolves the chosen commit, rejects mismatching git-archive revision metadata and runtime/credential files, and verifies the artifact SHA256 again after upload.

It prompts for the VPS password without saving it locally, pins the already-verified SSH host key, checks that loopback port 3038 is available or belongs to this Compose app, and backs up existing data before staging. The backup derives the database name and port from the running PostgREST service, queries the actual server version through the local PostgreSQL peer connection, and uses that major version's `pg_dump`. It passes no DB password or credential-bearing URI in arguments, process listings, files, or logs.

It builds the new app in a separate release directory and compares existing/new real metrics through read-only GET requests. `GET /api/health` reports `release`, which must match the staged commit before domain switching. Domain switching is a separate command and occurs only after validation.

Do not run `docker compose down` on the old app or remove its external network. Do not initialize a new empty visitor database. Retain rollback backups and the old container until the new release is accepted.
