#!/usr/bin/env bash
# Installs the AGRAV games server on Ubuntu 22.04 / 24.04 (a server, or WSL with systemd on).
#   sudo bash deploy/install.sh [git-url] [domain]
# What it does: Node 22 from NodeSource, a system user, the checkout in
# /opt/agrav, production dependencies, the systemd unit, nginx + the site
# config, ufw (not on WSL). TLS: run certbot afterwards (printed at the end).
# Run again to update. Step by step, and how to remove it all: INSTALL.md.
set -euo pipefail
REPO="${1:-https://github.com/mstevana/agrav.git}"
DOMAIN="${2:-games.example.com}"
DEST=/opt/agrav

if [ "$(id -u)" -ne 0 ]; then echo "run as root (sudo)"; exit 1; fi
# the server runs as a systemd service; without systemd the script would stop halfway
if [ "$(ps -p 1 -o comm=)" != "systemd" ]; then
  echo "systemd is not running (PID 1 is $(ps -p 1 -o comm=))."
  echo "On WSL: put [boot] systemd=true in /etc/wsl.conf, run 'wsl --shutdown' in Windows, reopen. See INSTALL.md."
  exit 1
fi
WSL=0; grep -qi microsoft /proc/version && WSL=1

echo "== packages"
apt-get update -y
apt-get install -y ca-certificates curl git nginx ufw
# The service runs /usr/bin/node (deploy/agrav.service), so that is the one to check: a Node 22
# from nvm or /usr/local on root's PATH would pass a `command -v node` test while the service
# could not start.
if [ ! -x /usr/bin/node ] || [ "$(/usr/bin/node -v | cut -c2-3)" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
/usr/bin/node -v

echo "== user + checkout"
id -u agrav >/dev/null 2>&1 || useradd --system --home "$DEST" --shell /usr/sbin/nologin agrav
# The checkout belongs to the service user, and git refuses to work as root in a repository owned
# by someone else ("dubious ownership"), so name it safe for this one command.
if [ -d "$DEST/.git" ]; then git -c safe.directory="$DEST" -C "$DEST" pull --ff-only; else git clone "$REPO" "$DEST"; fi
cd "$DEST"
npm install --omit=dev --no-audit --no-fund
chown -R agrav:agrav "$DEST"

echo "== systemd"
cp deploy/agrav.service /etc/systemd/system/agrav.service
systemctl daemon-reload
systemctl enable agrav
systemctl restart agrav
sleep 1
systemctl --no-pager --lines=5 status agrav || true

echo "== nginx"
# Written once. On a re-run (an update) the site is left as it is: certbot has added HTTPS to it,
# and writing the template over it would quietly take the site back to plain HTTP.
if [ ! -f /etc/nginx/sites-available/agrav ]; then
  sed "s/games.example.com/$DOMAIN/g" deploy/nginx.conf > /etc/nginx/sites-available/agrav
else
  echo "keeping the existing /etc/nginx/sites-available/agrav"
fi
ln -sf /etc/nginx/sites-available/agrav /etc/nginx/sites-enabled/agrav
rm -f /etc/nginx/sites-enabled/default
nginx -t                     # on its own line, so a config nginx rejects stops the script here
systemctl reload nginx

if [ "$WSL" = 1 ]; then
  echo "== firewall: skipped on WSL (Windows' own firewall applies; see INSTALL.md)"
else
  echo "== firewall"
  # Keep SSH open on every port sshd is configured for, not only 22: enabling ufw with the wrong
  # port allowed locks you out of the server.
  ufw allow OpenSSH >/dev/null
  for p in $(sshd -T 2>/dev/null | awk '$1 == "port" { print $2 }'); do ufw allow "$p/tcp" >/dev/null; done
  ufw allow 'Nginx Full' >/dev/null
  ufw --force enable >/dev/null
  ufw status
fi

echo
echo "Installed. Health: curl -s http://127.0.0.1:8080/api/health"
echo "Site:     http://$DOMAIN/agrav/"
echo "TLS:      apt-get install -y certbot python3-certbot-nginx && certbot --nginx -d $DOMAIN"
echo "Update:   sudo bash $DEST/deploy/install.sh $REPO $DOMAIN"
