"""Create a portable static edition and verify a fresh extraction below validation."""
from pathlib import Path
from zipfile import ZipFile, ZIP_STORED, ZIP_DEFLATED
from hashlib import sha256

base = Path(__file__).resolve().parents[1]
out = base / 'release'
out.mkdir(exist_ok=True)
bundle = out / 'DEAD_AIR_v3.6.2.zip'
items = [base / x for x in ['index.html', '.nojekyll']]
for part in ['chapters', 'config', 'core', 'scenes', 'shared', 'audio']:
    items += sorted(x for x in (base / part).rglob('*') if x.is_file() and (part!='audio' or x.suffix.lower()=='.mp3') and x.name!='midnight.png')
with ZipFile(bundle, 'w', allowZip64=True) as z:
    for p in items:
        assert p.resolve().is_relative_to(base) and p.suffix not in {'.mov', '.psd'}
        name = p.relative_to(base).as_posix()
        method = ZIP_STORED if p.suffix.lower() in {'.png','.webp','.jpg','.mp3'} else ZIP_DEFLATED
        z.write(p, name, compress_type=method)
with ZipFile(bundle) as z:
    assert z.testzip() is None
    assert len(z.namelist()) == len(set(z.namelist()))
    assert all('/validation/' not in p and not p.startswith(('validation/','tools/','release/')) for p in z.namelist())
    unpacked = base / 'validation' / ('offline-' + sha256(bundle.read_bytes()).hexdigest()[:10])
    z.extractall(unpacked)
    for source in items:
        assert (unpacked / source.relative_to(base)).read_bytes() == source.read_bytes()
digest = sha256(bundle.read_bytes()).hexdigest()
(out / 'SHA256.txt').write_text(digest+'  '+bundle.name+'\n', encoding='utf-8')
(base / 'validation' / 'extraction.txt').write_text(unpacked.name, encoding='utf-8')
print(len(items), bundle.stat().st_size, digest, unpacked)
