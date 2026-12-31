# Lessons from Eryri (Snowdonia)

- **How to build it again.** `npm run new -- "Eryri National Park" --name "Eryri (Snowdonia)" --at "53.078,-4.06" --reach 8000 --extract .cache/eryri.osm.pbf`, with an extract of the area from [Slice OSM](https://slice.openstreetmap.us). Then run `node site/scripts/art/dolbadarn.mjs`, because the castle stands on the ground's heights.
- **Crags look like trees to a laser scan.** The scan has a surface and a bare ground, and on a cliff they differ by several meters without a single leaf. The builder first put thousands of trees on Tryfan and Clogwyn Du'r Arddu. `onSoil` in `builder/cities/gb-eryri-snowdonia.mjs` leaves out any tree above 450 m or on ground steeper than 42°. That also loses the few real rowans that grow on ledges.
- **A mountain railway needs its own slope.** Ordinary tracks climb at most 4.5% here, so the Snowdon Mountain Railway stood on a green bank as high as a house. OpenStreetMap marks it with `rack`, and `builder/trains.mjs` now lets such a track climb 25%.
- **A clear day in July.** In spring the bracken is brown. The photo of July 12, 2026 has no cloud over the whole map and shows the lakes dark.
- **A castle is walls, not a building.** The map has the round tower and the lines of the walls. The scan gave the height of the tower's broken rim, and the walls stand as high as they do today, not as they once did.
- **Mountain streams were the slow part.** 2,000 of them took a quarter of the opening time. `streams` in the city's file lets them lie within 2.5 m of their line instead of 1 m, which leaves out many corners that nobody can see.
- **A rebuild rewrites `facts.json`.** Put back the names of the Welsh Slate Museum and St Mary's Church, which the map lacks or shortens.
- **Two peaks are called Tryfan.** The famous one opened the page of a hill beside Moel Eilio, because the viewer kept its pages by name. It takes the nearest now.
- **A small church reads well from a 1 m scan.** The nave, the gable across, the bellcote and the lean-to of St Mary's all show, with their gutters and ridges.
- **People start on the Miners' Track,** at the shore of Llyn Llydaw, with Yr Wyddfa across the water.
- **What is estimated:** the colors, the windows of the Welsh Slate Museum and St Mary's Church, and the thickness of the castle's low walls.
- **Ideas left:** The bridge at Beddgelert, the Pen-y-Gwryd Hotel, the quarry terraces of Dinorwig and the Ogwen side of the mountains would all repay a closer look.
