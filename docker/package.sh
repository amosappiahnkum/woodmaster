#!/usr/bin/env bash
# Build a deploy package on a machine WITH internet (the server does not need any).
#
#   docker/package.sh
#
# Creates dist/woodmaster-deploy-<date>-<commit>.tar: copy that one file to the server
# (scp / USB), into the app folder, then there:
#   tar xf woodmaster-deploy-*.tar && ./deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

PLATFORM="${PLATFORM:-linux/amd64}"   # the server's CPU architecture
VERSION="$(date +%Y-%m-%d)-$(git rev-parse --short HEAD)"
[ -z "$(git status --porcelain --untracked-files=no)" ] || VERSION="$VERSION-modified"

OUT=dist/woodmaster-deploy
rm -rf "$OUT" && mkdir -p "$OUT"

echo "==> Building the image for $PLATFORM (version $VERSION)"
docker buildx build --platform "$PLATFORM" -t woodmaster:latest --load .

echo "==> Saving the image"
docker save woodmaster:latest | gzip > "$OUT/woodmaster-image.tar.gz"

cp docker-compose.yml .env.example "$OUT/"
cp docker/server/deploy.sh docker/server/rollback.sh "$OUT/"
chmod +x "$OUT/deploy.sh" "$OUT/rollback.sh"
echo "$VERSION" > "$OUT/VERSION"

TAR="dist/woodmaster-deploy-$VERSION.tar"
# Files only (no "./" entry), so extracting does not change the app folder's permissions.
# No macOS extras ("._" files, extended attributes): Linux tar warns about them.
# Owner root: extracted with sudo, the files would otherwise belong to the Mac's user id.
COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata --format ustar --uid 0 --gid 0 --uname root --gname root -cf "$TAR" -C "$OUT" $(ls -A "$OUT")
echo
echo "Package: $TAR ($(du -h "$TAR" | cut -f1))"
echo "On the server, in the app folder (next to .env):"
echo "  tar xf $(basename "$TAR") && ./deploy.sh"
