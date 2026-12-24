#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -f "$tmp/force" "$tmp/force.simd"; rmdir "$tmp"' EXIT
build() {
    dest=$1
    shift
    if [ "${CC:-clang}" = zig ]; then
        set -- zig cc --target=wasm32-freestanding "$@"
    else
        set -- "${CC:-clang}" --target=wasm32 "$@"
    fi
    "$@" -O3 -mbulk-memory -fwrapv -nostdlib -ffreestanding \
        -Wl,--no-entry,--export=prepare,--export=tick,--export=__heap_base,--strip-all \
        -o "$dest" force.c
}
build "$tmp/force"
build "$tmp/force.simd" -msimd128
python3 - "$tmp/force" <<'PY'
import base64, pathlib, re, sys
p = pathlib.Path("../force-viewer.js")
s = p.read_text()
for name, suffix in [('force64', ''), ('forceSIMD64', '.simd')]:
    data = base64.b64encode(pathlib.Path(sys.argv[1] + suffix).read_bytes()).decode()
    s, count = re.subn(f'const {name} = "[^"]*";', f'const {name} = "{data}";', s)
    assert count == 1
p.write_text(s)
PY
