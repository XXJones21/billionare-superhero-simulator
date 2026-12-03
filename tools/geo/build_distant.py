"""Rebuild the visual-only horizon from the shipped, checksummed geographic cells.

No network, invented hills or new coverage. ODbL derived database; see docs/MAP_DATA.md.
"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / 'public/world/bay-corridor'


def build():
    manifest = json.loads((BASE / 'manifest.json').read_text())
    cells = []
    for record in manifest['chunks']:
        raw = (BASE / record['file']).read_bytes()
        assert hashlib.sha256(raw).hexdigest() == record['sha256'], record['id']
        data = json.loads(raw)
        # 62.5 m grid, including identical shared-edge samples. Shorelines are approximate.
        heights = [round(data['terrain']['heights'][row * 65 + col], 3)
                   for row in range(0, 65, 4) for col in range(0, 65, 4)]
        buildings = []
        for b in data['buildings']:
            ring = b['rings'][0]
            xs, zs = [p[0] for p in ring], [p[1] for p in ring]
            w, d = max(xs) - min(xs), max(zs) - min(zs)
            h = b['roof'] - b['base']
            if w < 3 or d < 3 or h < 6:
                continue
            # Approximate source footprint bounds, never a surveyed facade/landmark model.
            buildings.append((b['roof'], w * d, [round((min(xs)+max(xs))/2, 2),
                round(b['base'], 2), round((min(zs)+max(zs))/2, 2),
                round(w, 2), round(h, 2), round(d, 2)]))
        buildings.sort(key=lambda b: (b[0], b[1]), reverse=True)
        cells.append(dict(id=record['id'], center=record['center'], heights=heights,
                          buildings=[b[2] for b in buildings[:64]]))
    data = dict(schemaVersion=1, sourceManifestSha256=hashlib.sha256((BASE/'manifest.json').read_bytes()).hexdigest(),
                attribution='ODbL-1.0 derived database: Overture / OpenStreetMap contributors; DataSF PDDL; USGS public domain. See docs/MAP_DATA.md.',
                gridSize=17, extent=1000, cells=cells)
    payload = json.dumps(data, separators=(',', ':')).encode()
    (BASE / 'distant.json').write_bytes(payload)
    print(json.dumps(dict(bytes=len(payload), cells=len(cells), buildings=sum(len(c['buildings']) for c in cells),
                          sha256=hashlib.sha256(payload).hexdigest())))


if __name__ == '__main__':
    build()
