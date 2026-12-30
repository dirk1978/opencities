<!-- claude-projects-attribution: {"github_login":"dirk1978"} -->
_Requested on the [project thread](https://claude.ai/code/project/chan_01CEKF5kwdggVyWswLDsVNfM?thread=cmsg_01CEKF5kwdggVyWswLDsVNfM6foR3DrD7QNqh7ASAcwgWy)_

## What this adds

Barcelona, rebuilt on measured data. The place, its landmarks, its tour and its maintainer stay the same.

- **Buildings:** 43,294 of the 44,200 have a recorded height, up from 262. 10,443 small houses that were missing are there, joined into blocks.
- **Trees:** 134,077, up from 85,272. The woods of Montjuïc and around Park Güell keep every tree that the laser found.
- **Ground:** a height every 15 m instead of every 32 m. The Sagrada Família stood about 9 m too high, and Montjuïc Castle about 10 m.
- **Photo:** the 2025 aerial photo, which the place didn't have.

`builder/catalonia.mjs` is new. The Catalan institute's files can't be downloaded from many places, but its map service accepts a color scale, so the builder gives each 20 cm of height its own color and reads real heights back. Any town around Barcelona can use it.

The builder has seven new options, in `scene.mjs`, `ground.mjs` and `about.mjs`: `matched`, `wells`, `slight`, `oldBlocks` and `acrossEdge` for a city, and `midSize` and `under` for a photo. Only Barcelona sets them. One small change reaches other places the next time they are built: every building with a file in `buildings/` stays on a crowded map. The viewer in `src/engine` isn't touched, which is why there are no pictures of three other cities.

## Changed after the review

- **Building wings:** a low section now goes only when the rest of its building stands all around it. 14,000 sections are back, and w652520000, w671820143 and w1540769892 have their full footprint again.
- **Memory:** 243 MB instead of 248, because corners that stand out from a straight wall by less than 25 cm are left out.
- **Cut-off downloads:** both places now check that a picture ends with `IEND` and has the size that was asked for.
- **Addresses:** 61 of the 62 and all 8 opening hours are back. They belong to buildings across the map's edge. The last one, r10815093, lost its address on OpenStreetMap.
- **#1232:** all of its buildings are kept, and none of them overlaps another building by 30 m² or more. An old outline, w217139636, stood over eight of them and is gone.
- **Trees:** the walk showed trees standing in the streets. Most are back on the sidewalk, and 1,854 of the 134,077 still touch a drawn street, against 4,738 on `main`.
- **Build:** `about.mjs` loads the builder's records only where it needs them, so the site's bundle loads again. A new test checks that.
- **Shaped buildings:** they now also stay when a map is only slightly too full.

## Picture

![The Sagrada Família on the new map](https://raw.githubusercontent.com/dirk1978/opencities/barcelona-pictures/sagrada-familia.jpg)

![Montjuïc before and after](https://raw.githubusercontent.com/dirk1978/opencities/barcelona-pictures/montjuic.jpg)

![The Eixample before and after](https://raw.githubusercontent.com/dirk1978/opencities/barcelona-pictures/eixample.jpg)

These were drawn without a graphics card, so the farthest buildings hadn't loaded yet. They are from before the review.

## Sources

All from the [Institut Cartogràfic i Geològic de Catalunya (ICGC)](https://www.icgc.cat/en/Geoinformation-and-Maps/Data-and-products/Elevations/Territorial-elevations/Elevation-models), CC BY 4.0, checked 2026-12-29:

- Ground and roofs: 25 cm laser models of the metropolitan area, 2022
- Trees: plant heights from the regional laser scan, 2021 to 2023
- [Aerial photo](https://www.icgc.cat/en/Geoinformation-and-Maps/Online-services-Geoservices/WMS-Orthoimages/WMS-Territorial-Orthophoto): 25 cm, 2025

The map itself is OpenStreetMap.

## Speed

Windows 11, i5-14400F, RTX 3050, Chrome 159 with Direct3D 11. Measured at 1605fffb9, just before the last small fixes to trees and old outlines.

| Run | Place | Opens ms | All in ms | Longest freeze ms | Shapes MB | Page MB | Data to open MB | M triangles | Draws |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | es/barcelona (first) | **2110** | 11577 | 129 | 243 | 72 | 1.19 | 4.2 | 117 |
| 1 | gb/london | 1650 | 15165 | 169 | 202 | 117 | 1.71 | 3.03 | 166 |
| 2 | es/barcelona (first) | **2457** | 13232 | 152 | 243 | 72 | 1.19 | 4.21 | 117 |
| 2 | gb/london | 1559 | 11644 | 120 | 203 | 117 | 1.71 | 3 | 157 |
| 3 | gb/london (first) | **2066** | 12641 | 166 | 203 | 117 | 1.71 | 3 | 157 |
| 3 | es/barcelona | 1923 | 11098 | 134 | 243 | 72 | 1.19 | 4.2 | 117 |

Bold is over the 2 s limit. On this computer whichever place comes first goes over it, London too. `speed.mjs` asks for Apple's graphics system, so on Windows it was run with Direct3D 11 instead.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, or it changes nothing that anyone can see there. (Took the whole tour of Sagrada Família, Park Güell, Casa Milà, Camp Nou and Barcelona Cathedral, and walked in the Eixample, Sant Antoni, el Poble-sec, the old town and Montjuïc. The last fixes to trees and old outlines were only looked at from the air.)
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

Not refreshed: street signs, because OpenStreetMap's query service was busy. The old ones stay.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012ovjqMXANUhtE3ATdoiQng
