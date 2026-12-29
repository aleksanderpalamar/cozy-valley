#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 3 ]]; then
  echo "uso: package.sh <pasta-do-build> <versão> <pasta-de-saída>" >&2
  exit 2
fi

readonly SITE="$1" VERSION="$2" OUTPUT="$3"
readonly PACKAGE=cozy-valley.tar.gz

for file in index.html sw.js licencas.html; do
  if [[ ! -f "$SITE/$file" ]]; then
    echo "O build está incompleto: falta $file." >&2
    exit 1
  fi
done

mkdir -p "$OUTPUT"
printf '%s\n' "$VERSION" > "$SITE/VERSION"
cp "$SITE/VERSION" "$OUTPUT/VERSION"
tar --create --gzip --file "$OUTPUT/$PACKAGE" --directory "$SITE" \
  --sort=name --owner=0 --group=0 --numeric-owner .
(cd "$OUTPUT" && sha256sum "$PACKAGE" VERSION > SHA256SUMS)
