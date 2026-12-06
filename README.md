# Giappone 2027

An interactive map of the trip: each day is a station on a train line, with
its stops numbered on a map of Japan, the real track of every train ride, a
booking checklist, the flights and the ideas not yet placed.

Site: **https://ledsav.github.io/giappone-2027/** (once GitHub Pages is on, see below).
Each day has its own address, e.g. `…/giappone-2027/#d1228`.

## Change the trip

Everything about the trip is in **[`site/trip.js`](site/trip.js)**: hotels,
days, stops, flights, checklist, ideas and apps. The top of the file explains
every field.

1. Open `site/trip.js` on GitHub and click the pencil (Edit).
2. Change what you need and click **Commit changes**.
3. About a minute later the site is updated (tab **Actions** shows the progress).

Before publishing, a check reads the file. If something is wrong (a missing
comma, a hotel that does not exist, a stop outside Japan, an unknown category),
nothing is published, the old site stays online, and the failed run in
**Actions** lists each problem with the day and stop it is in.

Common edits:

- **Change a time or a note:** edit `t`, `t2` or `x` of the stop.
- **Add a stop:** copy a stop line, change it, keep the comma at the end.
  For `p`, right-click the place in Google Maps: the first line of the menu is
  `latitude, longitude`; click it to copy and paste it as `p:[35.6586,139.7454]`.
- **Mark something booked:** add `ok:1` (or remove `q:1`, "da decidere").
- **A reminder with no place:** leave out `p`; it is listed but not drawn.
- **Checklist:** add `{id:"unique-name", t:"What to do", w:"when"}` to `todo`.

## Preview on your computer

The page reads `geo.json`, so open it through a small local server:

```bash
python3 -m http.server -d site 8000     # then open http://localhost:8000
node tools/check_trip.mjs               # the same check GitHub runs
```

## Turn on GitHub Pages (once)

Settings → Pages → Build and deployment → Source: **GitHub Actions**.
Then Actions → **Publish site** → Run workflow (or push any change).

GitHub Pages is free for public repositories. A private repository needs
GitHub Pro (or a paid organisation plan) for Pages, and even then **the site
itself is public**: anyone with the link can open it. The page asks search
engines not to index it (`noindex`), but treat the link as something you share
only with your travel companions: it shows where you sleep and when you are away.

## The map data

`site/geo.json` (coastlines, lakes, railways and the train rides) is built by
[`tools/build_geo.py`](tools/build_geo.py) from public data. You only need it to
draw a **new train ride** on its real track:

1. Add an entry to `LEGS` in `tools/build_geo.py` (find line names with
   `python tools/build_geo.py --find 新宿`).
2. Rebuild: on GitHub, Actions → **Rebuild map data** → Run workflow (it commits
   the new `geo.json` and republishes). Locally:
   `pip install -r tools/requirements.txt && python tools/build_geo.py`.
3. Use the new key as `leg` in a stop's `to` in `site/trip.js`.

Rides without a `leg` are drawn as a dotted line, which needs no rebuild.

## Files

```
site/index.html      page layout and styles
site/app.js          page logic (map, days, checklist)
site/trip.js         THE ITINERARY: edit this
site/geo.json        map data (generated)
tools/check_trip.mjs check run before every publish
tools/build_geo.py   builds geo.json
.github/workflows/   publish on every push to main; rebuild map data by hand
```

## Credits

Railway and municipality data: 出典「国土数値情報（鉄道データ・行政区域データ）」（国土交通省）を加工して作成,
via [antfu/mlit-json](https://github.com/antfu/mlit-json),
[niiyz/JapanCityGeoJson](https://github.com/niiyz/JapanCityGeoJson) and
[smartnews-smri/japan-topography](https://github.com/smartnews-smri/japan-topography).
Also [dataofjapan/land](https://github.com/dataofjapan/land),
[Natural Earth](https://www.naturalearthdata.com/) and
[GLWD](https://github.com/datasets/glwd) (WWF). Map drawn with [Leaflet](https://leafletjs.com/).
