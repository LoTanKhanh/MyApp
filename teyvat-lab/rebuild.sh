#!/bin/sh
set -eu
mkdir -p data/go/lib/wasm
(cd data/gcsim-main && GOOS=js GOARCH=wasm go build -buildvcs=false -trimpath -ldflags="-s -w" -o ../test.wasm ./cmd/wasm)
cp "$(cd data/gcsim-main && go env GOROOT)/lib/wasm/wasm_exec.js" data/go/lib/wasm/
(cd data && node cache.cjs)
python3 build.py
