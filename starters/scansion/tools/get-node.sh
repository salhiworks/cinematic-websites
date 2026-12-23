#!/bin/sh
# Gets Node.js for this project only (into tools/node), when the computer has none.
# Nothing is installed on the computer itself. Usage: sh tools/get-node.sh
set -e
V=v24.24.0
cd "$(dirname "$0")"
if [ -x node/bin/node ] && node/bin/node -v >/dev/null 2>&1; then echo "Ready: $(pwd)/node/bin/node"; exit 0; fi
case "$(uname -s)" in Darwin) S=darwin ;; Linux) S=linux ;; *) echo "On Windows use tools/get-node.ps1"; exit 1 ;; esac
case "$(uname -m)" in arm64|aarch64) A=arm64 ;; *) A=x64 ;; esac
F="node-$V-$S-$A.tar.gz"; T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
echo "Getting Node.js $V from nodejs.org (about 50 MB)…"
curl -fSL --retry 3 -o "$T/$F" "https://nodejs.org/dist/$V/$F"
curl -fsSL --retry 3 -o "$T/sums" "https://nodejs.org/dist/$V/SHASUMS256.txt"
WANT=$(grep " $F\$" "$T/sums" | cut -d' ' -f1)
HAVE=$( (shasum -a 256 "$T/$F" 2>/dev/null || sha256sum "$T/$F") | cut -d' ' -f1)
[ -n "$WANT" ] && [ "$WANT" = "$HAVE" ] || { echo "The download is damaged. Run this again."; exit 1; }
mkdir -p node.new && tar -xzf "$T/$F" -C node.new --strip-components 1
[ -d node ] && mv node "node.old.$$"
mv node.new node
echo "Ready: $(pwd)/node/bin/node"
