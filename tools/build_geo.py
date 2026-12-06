"""Builds site/geo.json: the land, lakes, prefecture borders, railways and the
real track of each train ride ("legs") drawn on the map.

    pip install -r tools/requirements.txt
    python tools/build_geo.py               # rebuild site/geo.json
    python tools/build_geo.py --find 新宿    # list the lines through a station

Source files are downloaded once into tools/cache/ (about 100 MB, not committed).
You can also run it from GitHub: Actions > "Rebuild map data" > Run workflow.

To draw a new train ride: add an entry to LEGS below, rebuild, then use its key
as `leg` in site/trip.js. Each part of a leg is one ride on a set of lines
("line/operator", the Japanese names from MLIT: find them with --find) between
two [lat, lng] points near the stations. Use several parts when you change
operator (e.g. JR then Fujikyu).
"""
import json, math, os, sys, urllib.request
import networkx as nx
from shapely.geometry import shape, box, Polygon, LineString, mapping
from shapely.ops import unary_union, linemerge

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, 'cache')
OUT = os.path.join(HERE, '..', 'site', 'geo.json')
RAW = 'https://raw.githubusercontent.com/'

LEGS = {
    'hnd-ugu': [
        (['空港線/京浜急行電鉄', '本線/京浜急行電鉄'], (35.54498, 139.76707), (35.62771, 139.73809)),
        (['東海道線/東日本旅客鉄道', '東北線/東日本旅客鉄道', '山手線/東日本旅客鉄道'], (35.62814, 139.73854), (35.72145, 139.77803))],
    'ugu-shinjuku': [
        (['東北線/東日本旅客鉄道', '山手線/東日本旅客鉄道'], (35.72145, 139.77803), (35.69046, 139.70045))],
    'shinjuku-shimoyoshida': [
        (['中央線/東日本旅客鉄道'], (35.69046, 139.70045), (35.61308, 138.94215)),
        (['大月線/富士山麓電気鉄道'], (35.61308, 138.94215), (35.49797, 138.80376))],
    'shimoyoshida-kawaguchiko': [
        (['大月線/富士山麓電気鉄道', '河口湖線/富士山麓電気鉄道'], (35.49797, 138.80376), (35.49798, 138.76938))],
    'mishima-kyoto': [
        (['東海道新幹線/東海旅客鉄道'], (35.12671, 138.90969), (34.98461, 135.75834))],
    'kyoto-tokyo': [
        (['東海道新幹線/東海旅客鉄道'], (34.98461, 135.75834), (35.6811, 139.76788))],
    'kawaramachi-umeda': [
        (['京都線/阪急電鉄', '宝塚線/阪急電鉄'], (35.00378, 135.76872), (34.70562, 135.49858))],
    'kawaramachi-katsura': [
        (['京都線/阪急電鉄'], (35.00378, 135.76872), (34.9787, 135.70324))],
    'inari-kyoto': [
        (['奈良線/西日本旅客鉄道'], (34.96675, 135.77074), (34.98461, 135.75834))],
    'kyoto-nara': [
        (['京都線/近畿日本鉄道', '奈良線/近畿日本鉄道'], (34.98461, 135.75834), (34.68397, 135.82785))],
}
REVERSED = {'nara-kyoto': 'kyoto-nara', 'umeda-kawaramachi': 'kawaramachi-umeda'}

# Areas drawn with full-detail coastlines (lng/lat boxes).
BOX = {'tokyo': box(139.56, 35.52, 139.92, 35.78), 'fuji': box(138.68, 35.44, 138.86, 35.56),
       'kyoto': box(135.62, 34.92, 135.84, 35.07), 'osaka': box(135.40, 34.58, 135.56, 34.74),
       'nara': box(135.78, 34.64, 135.88, 34.72)}
# Areas whose local railways are drawn (the trip's corridor lines are always drawn).
RAIL_BOXES = [box(139.45, 35.45, 140.0, 35.85), box(135.3, 34.5, 135.95, 35.1), box(138.68, 35.44, 138.86, 35.56)]
CORRIDOR = {('中央線', '東日本旅客鉄道'), ('大月線', '富士山麓電気鉄道'), ('河口湖線', '富士山麓電気鉄道'),
            ('東海道新幹線', '東海旅客鉄道'), ('御殿場線', '東海旅客鉄道')}
PREF_LABELS = {'東京都': 'Tokyo', '山梨県': 'Yamanashi', '静岡県': 'Shizuoka', '京都府': 'Kyoto', '大阪府': 'Osaka',
               '奈良県': 'Nara', '神奈川県': 'Kanagawa', '愛知県': 'Aichi', '滋賀県': 'Shiga', '長野県': 'Nagano',
               '兵庫県': 'Hyogo', '三重県': 'Mie', '千葉県': 'Chiba', '埼玉県': 'Saitama', '岐阜県': 'Gifu'}


def fetch(name, url):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name)
    if not os.path.exists(path) or os.path.getsize(path) < 100:
        print('download', url)
        with urllib.request.urlopen(url, timeout=120) as r, open(path, 'wb') as f:
            f.write(r.read())
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def stations():
    return fetch('stations.json', RAW + 'antfu/mlit-json/main/data/stations.json')


def polys(g):
    if g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [x for x in getattr(g, 'geoms', []) if x.geom_type == 'Polygon']


def evenodd(geom):
    """Municipality files store islands as extra rings: combine every ring even-odd."""
    acc = None
    for p in polys(geom):
        for r in [p.exterior, *p.interiors]:
            P = Polygon(r).buffer(0)
            acc = P if acc is None else acc.symmetric_difference(P)
    return acc


def rnd(coords, n=5):
    return [[round(x, n), round(y, n)] for x, y in coords]


def poly_out(p):
    return [rnd(p.exterior.coords)] + [rnd(i.coords) for i in p.interiors if Polygon(i).area > 2e-7]


def glwd_lakes(bounds):
    t = fetch('glwd_2.topojson', RAW + 'datasets/glwd/master/json/glwd_2.topojson')
    sx, sy = t['transform']['scale']
    tx, ty = t['transform']['translate']
    arcs = []
    for a in t['arcs']:
        x = y = 0
        pts = []
        for dx, dy in a:
            x += dx
            y += dy
            pts.append((x * sx + tx, y * sy + ty))
        arcs.append(pts)

    def ring(ids):
        out = []
        for i in ids:
            pts = arcs[i] if i >= 0 else arcs[~i][::-1]
            out.extend(pts if not out else pts[1:])
        return out
    res = []
    for g in t['objects']['layer1']['geometries']:
        parts = [g['arcs']] if g['type'] == 'Polygon' else g['arcs'] if g['type'] == 'MultiPolygon' else []
        for p in parts:
            r = ring(p[0])
            xs = [q[0] for q in r]
            ys = [q[1] for q in r]
            if any(box(min(xs), min(ys), max(xs), max(ys)).intersects(b) for b in bounds):
                res.append(Polygon(r, [ring(h) for h in p[1:]]))
    return res


def build():
    # detailed land from full-resolution municipality outlines (MLIT N03)
    n03 = fetch('n03_s0010.json', RAW + 'smartnews-smri/japan-topography/main/data/municipality/geojson/s0010/N03-21_210101.json')
    detail = []
    for k, b in BOX.items():
        parts = []
        for f in n03['features']:
            pr = f['properties']
            if not shape(f['geometry']).buffer(0.01).intersects(b):
                continue
            code = pr['N03_007']
            if code:
                j = fetch(f'muni_{code}.json', RAW + f'niiyz/JapanCityGeoJson/master/geojson/{code[:2]}/{code}.json')
                parts += [evenodd(shape(x['geometry'])) for x in j['features']]
            else:  # land with no municipality (e.g. Tokyo's central breakwater)
                parts.append(shape(f['geometry']).buffer(0))
        u = unary_union(parts).intersection(b).simplify(0.00006, preserve_topology=True)
        detail.append(u)
        print(k, 'detail ok')

    jp = fetch('japan.geojson', RAW + 'dataofjapan/land/master/japan.geojson')
    pg = {f['properties']['nam_ja']: shape(f['geometry']).buffer(0) for f in jp['features']}
    coarse = unary_union(list(pg.values()))
    boxes = unary_union(list(BOX.values()))
    near = box(134.0, 33.3, 141.2, 36.6)
    c_near = coarse.intersection(near).difference(boxes).simplify(0.0012, preserve_topology=True)
    c_far = coarse.difference(near).simplify(0.01, preserve_topology=True)
    land = [p for p in polys(c_far) if p.area > 0.0004] + polys(c_near) + [p for d in detail for p in polys(d)]
    land = [p for p in land if p.area > 2e-7]

    plabels = []
    for nm, g in pg.items():
        if nm in PREF_LABELS:
            pt = max(polys(g), key=lambda p: p.area).representative_point()
            plabels.append([round(pt.y, 3), round(pt.x, 3), PREF_LABELS[nm], nm])
    borders = []
    names = list(pg)
    area = box(134.6, 33.8, 140.9, 36.4)
    for i in range(len(names)):
        for k in range(i + 1, len(names)):
            a, b = pg[names[i]], pg[names[k]]
            if not (a.intersects(area) and b.intersects(area) and a.intersects(b)):
                continue
            s = a.boundary.intersection(b.boundary)
            if s.geom_type in ('MultiLineString', 'GeometryCollection') and not s.is_empty:
                s = linemerge([g for g in getattr(s, 'geoms', [s]) if g.geom_type == 'LineString']) or s
            for l in getattr(s, 'geoms', [s]):
                if l.geom_type == 'LineString' and l.length > 0.02:
                    borders.append(rnd(l.simplify(0.003).coords, 3))

    water = []
    lakes = fetch('ne_10m_lakes.geojson', RAW + 'nvkelso/natural-earth-vector/master/geojson/ne_10m_lakes.geojson')
    for f in lakes['features']:
        if f['properties'].get('name') == 'Biwa Ko':
            water.append(shape(f['geometry']).simplify(0.002))
    water += glwd_lakes([box(138.5, 35.3, 139.2, 35.7), box(139.5, 35.4, 140.1, 35.9), box(135.3, 34.5, 136.3, 35.6)])

    secs = fetch('sections.json', RAW + 'antfu/mlit-json/main/data/sections.json')
    JR = {'東日本旅客鉄道', '東海旅客鉄道', '西日本旅客鉄道'}
    METRO = {'東京地下鉄', '東京都', '大阪市高速電気軌道', '京都市'}
    groups = {}
    for s in secs:
        l = LineString(s['coordinates'])
        key = (s['line'], s['operator'])
        if any(l.intersects(b) for b in RAIL_BOXES) or (key in CORRIDOR and l.intersects(box(135.3, 34.5, 139.9, 35.9))):
            groups.setdefault(key, []).append(l)
    rails = []
    for (line, op), ls in groups.items():
        cat = 's' if '新幹線' in line else 'j' if op in JR else 'm' if op in METRO else 'p'
        if cat == 's' and line != '東海道新幹線':
            ls = [l for l in ls if any(l.intersects(b) for b in RAIL_BOXES)]
        m = linemerge(ls)
        for l in getattr(m, 'geoms', [m]):
            rails.append({'c': cat, 'n': line, 'o': op, 'p': rnd(l.simplify(0.00008).coords)})

    graphs = {}

    def graph(keys):
        keys = tuple(sorted(keys))
        if keys not in graphs:
            g = nx.Graph()
            for s in secs:
                if f"{s['line']}/{s['operator']}" in keys:
                    cs = [(round(x, 5), round(y, 5)) for x, y in s['coordinates']]
                    for a, b in zip(cs, cs[1:]):
                        g.add_edge(a, b, w=math.dist(a, b))
            if not g.nodes:
                raise SystemExit(f'No track found for {keys}: check the names with --find')
            # join tracks that nearly touch (parallel tracks, changes at stations)
            buckets = {}
            for n in g.nodes:
                buckets.setdefault((int(n[0] / 0.0005), int(n[1] / 0.0005)), []).append(n)
            for (bx, by), ns in buckets.items():
                cand = [m for dx in (-1, 0, 1) for dy in (-1, 0, 1) for m in buckets.get((bx + dx, by + dy), [])]
                for n in ns:
                    for m in cand:
                        if n < m and math.dist(n, m) < 0.0004 and not g.has_edge(n, m):
                            g.add_edge(n, m, w=math.dist(n, m) * 3)
            graphs[keys] = g
        return graphs[keys]

    def near_node(g, p):
        return min(g.nodes, key=lambda n: (n[0] - p[1]) ** 2 + (n[1] - p[0]) ** 2)

    legs = {}
    for k, parts in LEGS.items():
        out = []
        for keys, a, b in parts:
            g = graph(keys)
            path = nx.shortest_path(g, near_node(g, a), near_node(g, b), weight='w')
            out.extend(path if not out else path[1:])
        legs[k] = [[round(y, 5), round(x, 5)] for x, y in LineString(out).simplify(0.00005).coords]
        print('leg', k, len(legs[k]), 'points')
    for k, src in REVERSED.items():
        legs[k] = legs[src][::-1]

    data = {'land': [poly_out(p) for p in land], 'water': [poly_out(p) for w in water for p in polys(w)],
            'borders': borders, 'plabels': plabels, 'rails': rails, 'legs': legs}
    s = json.dumps(data, separators=(',', ':'), ensure_ascii=False)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(s)
    print('wrote', os.path.normpath(OUT), len(s) // 1024, 'KB')


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--find':
        q = sys.argv[2]
        for s in stations():
            if q in s['name']:
                print(f"{s['name']}  {s['line']}/{s['operator']}  ({s['lat']:.5f}, {s['lng']:.5f})")
    else:
        build()
