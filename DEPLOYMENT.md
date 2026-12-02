# Docker SQLite deployment

Production now runs on Proxmox CT146, `/opt/projects/blanket-sqlite`, at port 3011. The existing Caddy route for `blanket.madkengaming.com` targets `192.168.40.146:3011`. The API currently has no application authentication; the pre-existing public access policy was retained.

The application code is unchanged from source commit e368ec020638595bb30692c62ff28958d6f55b5e. Docker packages Bun 1.3.6; a directory bind mount persists SQLite at `./data/db.sqlite`. Keep `.env` mode 0600 and outside the image; supply the existing Visual Crossing/location/timezone configuration privately. This branch removes tracking of the runtime database; older repository history can still contain database copies.

Start with `docker compose up -d --build`; verify `docker compose ps` and `/api/temperature-ranges`. Weather runs in CT146 through `blanket-weather.service` and `blanket-weather.timer` at 02:00 America/New_York. Its command is `docker compose exec -T app bun run scripts/fetch-yesterday.ts`. Do not enable a second scheduler in the app or old CT132.

PVE `/usr/local/sbin/blanket-data-backup` takes an online SQLite backup, validates integrity, and writes timestamped SQLite files with SHA-256 sidecars under `/mnt/proxmox-backups-nfs/application-backups/blanket/`. It refuses the wrong mount source. `blanket-data-backup.timer` runs daily at 03:15 America/New_York. Initial policy preserves backups without automatic pruning; review growth and retention intentionally. Files share the NAS failure domain with PBS; independent/off-site copying and end-to-end backup-failure alerting are not implemented by this change.

CT146 is also included in PVE's two-hour PBS snapshot job. CT132 is stopped with on-boot disabled and its old app service/weather cron disabled; a protected retirement PBS backup is retained. Rollback requires stopping the new weather timer and app, reconciling all new SQLite writes, restoring the old service/cron and route. Do not route back to a stale database blindly.

Docker packaging changes are committed locally on branch `feat/docker-sqlite-deployment`; publication to GitHub requires Jesse's confirmation. The current deployed directory is not a Git checkout and has no GitHub-driven deployment pipeline.
