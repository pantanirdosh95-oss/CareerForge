// One-off generator: samples points on land from Natural Earth (world-atlas, 110m)
// and writes them to lib/content/landDots.json for the landing-page globe.
// Run: node scripts/generate-land-dots.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";

const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/land-110m.json", import.meta.url)));
const land = feature(topo, topo.objects.land);
const STEP = 1.7; // degrees between dots (roughly equal-area spacing)
const dots = [];
for (let lat = -58; lat <= 82; lat += STEP) {
    const lonStep = STEP / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    for (let lon = -180; lon < 180; lon += lonStep) {
        if (geoContains(land, [lon, lat])) dots.push([+lat.toFixed(2), +lon.toFixed(2)]);
    }
}
writeFileSync(new URL("../lib/content/landDots.json", import.meta.url), JSON.stringify(dots));
console.log(`wrote ${dots.length} land dots`);
