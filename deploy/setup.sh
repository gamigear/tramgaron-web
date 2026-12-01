#!/usr/bin/env bash
# Cài lần đầu trên Ubuntu 22.04/24.04 (chạy bằng user có sudo). Không chứa bí mật: tự sinh vào /srv/tramgaron/.env
set -euo pipefail
REPO=${REPO:-https://github.com/gamigear/tramgaron-web.git}
SITE=${SITE:-https://tramgaron.com}

# Swap 4 GB để build Next.js không hết RAM trên VPS nhỏ
if ! swapon --show | grep -q /swapfile; then
  sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

sudo apt-get update -y
sudo apt-get install -y unattended-upgrades curl git postgresql debian-keyring debian-archive-keyring apt-transport-https ufw
# Node 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
# Caddy
curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key | sudo gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt | sudo tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
sudo apt-get update -y && sudo apt-get install -y caddy

sudo useradd --system --create-home --home-dir /srv/tramgaron --shell /usr/sbin/nologin tramgaron 2>/dev/null || true
sudo mkdir -p /srv/tramgaron/media /srv/tramgaron/backup

# Postgres + .env (bí mật sinh ngẫu nhiên, chỉ nằm trên máy chủ)
if [ ! -f /srv/tramgaron/.env ]; then
  DBPASS=$(openssl rand -hex 24)
  sudo -u postgres psql -v ON_ERROR_STOP=1 -c "CREATE USER tramgaron WITH PASSWORD '$DBPASS';" -c "CREATE DATABASE tramgaron OWNER tramgaron;"
  sudo tee /srv/tramgaron/.env >/dev/null <<ENV
DATABASE_URL=postgres://tramgaron:$DBPASS@127.0.0.1:5432/tramgaron
PAYLOAD_SECRET=$(openssl rand -hex 32)
NEXT_PUBLIC_SITE_URL=$SITE
REQUIRE_POSTGRES=1
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
ENV
  sudo chmod 600 /srv/tramgaron/.env
fi

[ -d /srv/tramgaron/app/.git ] || sudo git clone "$REPO" /srv/tramgaron/app
sudo ln -sfn /srv/tramgaron/media /srv/tramgaron/app/media
sudo chown -R tramgaron:tramgaron /srv/tramgaron

sudo cp /srv/tramgaron/app/deploy/Caddyfile /etc/caddy/Caddyfile
sudo cp /srv/tramgaron/app/deploy/tramgaron.service /etc/systemd/system/
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443/tcp && sudo ufw allow 443/udp && sudo ufw --force enable
( sudo crontab -l 2>/dev/null | grep -v tramgaron/app/deploy/backup.sh; echo "15 3 * * * /srv/tramgaron/app/deploy/backup.sh" ) | sudo crontab -
# Khoá chặt SSH: chỉ đăng nhập bằng khoá, không cho root (kiểm tra user hiện tại có khoá trước)
if [ -s "$HOME/.ssh/authorized_keys" ] && [ "$(id -u)" != "0" ]; then
  printf 'PasswordAuthentication no\nPermitRootLogin no\nKbdInteractiveAuthentication no\n' | sudo tee /etc/ssh/sshd_config.d/90-tramgaron.conf >/dev/null
  sudo sshd -t && sudo systemctl reload ssh || sudo systemctl reload sshd
fi
sudo dpkg-reconfigure -f noninteractive unattended-upgrades
echo "Xong phần cài. Tiếp: sudo /srv/tramgaron/app/deploy/deploy.sh"
