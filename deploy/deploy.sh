#!/usr/bin/env bash
# Cập nhật mã mới nhất, build, chạy migrate rồi khởi động lại. Chạy bằng sudo.
set -euo pipefail
cd /srv/tramgaron/app
sudo -u tramgaron git pull --ff-only
sudo -u tramgaron bash -c 'set -a; . /srv/tramgaron/.env; set +a
  npm ci --no-audit --no-fund
  # Lần đầu chưa có migration thì tạo từ schema hiện tại
  ls src/migrations/*.ts >/dev/null 2>&1 || npx payload migrate:create init
  npx payload migrate
  npm run build
  cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
  ln -sfn /srv/tramgaron/media .next/standalone/media'
systemctl daemon-reload
systemctl enable --now tramgaron
systemctl restart tramgaron
systemctl reload caddy
sleep 5; curl -fsS -o /dev/null -w "web: %{http_code}\n" http://127.0.0.1:3000/
