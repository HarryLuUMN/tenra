"""Keep the downloadable starter in sync with the shipped JavaScript."""
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
page = (root / 'examples/quickstart.html').read_bytes()
src = b'src="../tenra.js"'
if page.count(src) != 1:
    raise SystemExit('Expected one library reference in examples/quickstart.html')
files = {
    'quickstart.html': page.replace(src, b'src="./tenra.js"'),
    'tenra.js': (root / 'tenra.js').read_bytes(),
    'LICENSE': (root / 'LICENSE').read_bytes(),
}
archive = root / 'Tenra-Starter.zip'
if '--check' in sys.argv:
    with ZipFile(archive) as z:
        if z.namelist() != list(files) or any(z.read(f) != b for f, b in files.items()):
            raise SystemExit('Stale Tenra-Starter.zip. Run npm run build.')
else:
    with ZipFile(archive, 'w') as z:
        for name, data in files.items():
            item = ZipInfo(name)
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            z.writestr(item, data, compress_type=ZIP_DEFLATED, compresslevel=9)
