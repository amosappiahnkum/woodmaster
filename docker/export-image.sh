#!/usr/bin/env bash
# Build the image on a machine WITH internet and save it to a file you can copy
# to the offline server (scp / USB). Then on the server: docker/deploy.sh woodmaster.tar.gz
set -euo pipefail
cd "$(dirname "$0")/.."

PLATFORM="${PLATFORM:-linux/amd64}"   # the server's CPU architecture
OUT="${1:-woodmaster.tar.gz}"

docker buildx build --platform "$PLATFORM" -t woodmaster:latest --load .
docker save woodmaster:latest | gzip > "$OUT"
echo "Saved $OUT ($(du -h "$OUT" | cut -f1)). Copy it with docker-compose.yml and docker/deploy.sh to the server."
