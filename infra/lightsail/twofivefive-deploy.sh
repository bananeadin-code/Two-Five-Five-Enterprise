#!/usr/bin/env bash
set -euo pipefail

readonly app_dir=/opt/twofivefive
readonly target="$app_dir/twofivefive-server.jar"
readonly previous="$app_dir/twofivefive-server.jar.prev"
readonly service=twofivefive-api
readonly max_bytes=$((200 * 1024 * 1024))
readonly marker='BOOT-INF/classes/com/twofivefive/server/TwofivefiveServerApplication.class'

exec 9>/run/twofivefive-deploy.lock
flock -n 9 || { echo "Another deploy is running" >&2; exit 1; }

incoming=$(mktemp "$app_dir/incoming.XXXXXX")
trap 'rm -f "$incoming"' EXIT

head -c "$((max_bytes + 1))" > "$incoming"
size=$(stat -c %s "$incoming")
if (( size == 0 || size > max_bytes )); then
	echo "Rejected: the jar is empty or larger than allowed" >&2
	exit 1
fi

if ! python3 -c 'import sys, zipfile; sys.exit(0 if sys.argv[2] in zipfile.ZipFile(sys.argv[1]).namelist() else 1)' "$incoming" "$marker" 2>/dev/null; then
	echo "Rejected: not a Two Five Five server jar" >&2
	exit 1
fi

healthy() {
	for _ in $(seq 1 45); do
		if curl -fsS -o /dev/null --max-time 3 http://127.0.0.1:8080/api/cases; then
			return 0
		fi
		sleep 2
	done
	return 1
}

chmod 644 "$incoming"
if [[ -f "$target" ]]; then
	cp -p "$target" "$previous"
fi
mv "$incoming" "$target"
systemctl restart "$service"

if healthy; then
	echo "Deployed $(sha256sum "$target" | cut -c1-12)"
	exit 0
fi

echo "Health check failed" >&2
journalctl -u "$service" -n 40 --no-pager >&2 || true
if [[ -f "$previous" ]]; then
	cp -p "$previous" "$target"
	systemctl restart "$service"
	if healthy; then
		echo "Rolled back to the previous version" >&2
	else
		echo "Rollback also failed" >&2
	fi
fi
exit 1
