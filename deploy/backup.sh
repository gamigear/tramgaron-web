#!/usr/bin/env bash
# Sao lưu Postgres + ảnh mỗi đêm, giữ 14 bản. Cron: 15 3 * * * /srv/tramgaron/app/deploy/backup.sh
set -euo pipefail
D=/srv/tramgaron/backup; mkdir -p "$D"; T=$(date +%F)
sudo -u postgres pg_dump -Fc tramgaron > "$D/db-$T.dump"
tar -czf "$D/media-$T.tgz" -C /srv/tramgaron media 2>/dev/null || true
find "$D" -type f -mtime +14 -delete
