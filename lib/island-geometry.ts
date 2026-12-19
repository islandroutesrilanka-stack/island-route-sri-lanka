/**
 * Sri Lanka map geometry for DestinationMap (/destinations), the site's only
 * map. It was shared with IslandMap (/tours) until that map was removed.
 */

/**
 * Coastline derived from Natural Earth 1:10m Admin 0 Countries (public domain),
 * via the `world-atlas` TopoJSON build. Projected with d3-geo's Mercator fitted
 * to the viewBox below, then Douglas–Peucker simplified to 204 points on the
 * mainland — about 1.3px of tolerance at the size this renders, so the loss is
 * sub-pixel while the file stays ~3KB.
 *
 * That derivation was a one-off. d3-geo, topojson-client and world-atlas were
 * used to produce these strings and are deliberately NOT project dependencies:
 * the coastline of Sri Lanka is not going to change, so shipping a projection
 * library to redraw it on every page load would be absurd.
 *
 * Four landmasses, in order: mainland, Mannar, Delft, the Jaffna islands. The
 * Batticaloa lagoon barrier is in the source data but omitted — at this size it
 * reads as a scratch alongside the coast rather than as an island.
 *
 * The viewBox is 100 × 176 because that is the island's true Mercator bounding
 * box (1 : 1.764). The container aspect below must keep matching it, otherwise
 * `preserveAspectRatio` letterboxes the SVG inside the box and the hotspot
 * percentages — which are percentages of the *container* — stop lining up.
 */
export const MAINLAND =
  "M99.24 123.51L99.56 128.6L97.15 138.24L94.91 142.79L94.74 145.22" +
  "L89.12 153.26L84.46 155.99L76.27 162.51L69.2 165.32L69.2 164.63" +
  "L68.4 164.48L67.91 165.85L65.18 167.21L51.53 171L47.35 174.48L44.78 174.48" +
  "L41.89 176L39.48 175.09L36.26 175.24L35.3 173.88L33.85 174.41L30.64 173.88" +
  "L24.86 171.07L24.53 171.45L19.71 166.68L16.82 160.62L16.02 156.37" +
  "L13.93 151.67L14.41 151.14L14.09 148.56L9.27 136.34L8.63 132.62" +
  "L9.27 127.16L7.18 119.56L7.5 118.42L8.63 122.15L9.27 120.17L8.95 119.03" +
  "L7.67 118.2L5.58 100.57L6.22 100.57L6.7 97.98L1.88 78.2L2.36 76.22" +
  "L1.88 72.8L3.33 71.43L5.58 66.86L4.13 69.98L5.58 70.97L4.13 73.4" +
  "L3.33 77.67L3.33 79.04L4.45 80.18L3.49 82.08L4.93 83.07L7.02 83.3" +
  "L7.99 82.54L6.22 79.34L7.67 76.53L6.7 72.34L7.67 70.66L9.75 58.4" +
  "L11.84 56.49L13.29 49.25L12.16 46.51L12.32 42.77L11.68 40.33L17.63 36.36" +
  "L20.2 28.81L20.68 23.69L18.43 22.47L17.79 19.87L21.8 18.12L22.77 16.66" +
  "L24.21 16.13L22.61 13.99L17.79 10.55L26.62 13.84L27.91 15.21L27.27 16.43" +
  "L28.23 17.05L34.5 14.91L42.85 17.35L36.26 13.61L34.66 14.14L31.93 13.53" +
  "L27.43 9.94L23.73 8.18L23.25 8.18L23.25 9.33L24.37 10.47L23.73 11.09" +
  "L20.68 8.79L19.71 8.41L21.48 10.25L20.36 10.02L13.61 6.5L11.36 2.75" +
  "L14.09 0.69L20.84 0.46L21.32 2.37L23.57 3.36L25.18 3.29L30.64 9.1" +
  "L35.3 11.47L29.68 7.11L26.46 3.36L21.64 1.38L21.48 0.69L22.45 0.31" +
  "L26.46 0.15L33.69 9.63L48.8 21.32L51.04 24.23L48.63 23.46L48.47 23.92" +
  "L50.88 26.21L51.85 26.75L51.2 25.6L52.17 25.29L54.9 30.94L52.97 30.49" +
  "L52.65 31.1L54.42 31.86L54.58 32.85L55.54 32.24L56.35 34.76L58.27 36.74" +
  "L57.63 37.51L56.51 36.29L54.58 35.68L56.67 37.89L57.15 39.11L56.35 40.1" +
  "L57.79 40.56L59.08 38.42L62.13 42.85L64.22 44.22L65.18 46.58L66.79 47.57" +
  "L67.91 51.16L68.24 50.55L68.88 50.85L70.48 53.29L70.48 54.13L69.2 55.12" +
  "L70.16 54.82L71.29 58.02L70.16 58.25L70.32 57.48L69.52 56.8L69.52 59.77" +
  "L67.11 58.55L65.99 60.08L67.75 59.16L69.52 61.37L72.57 61.6L73.38 61.14" +
  "L72.89 60.08L74.5 59.39L76.43 60.91L77.39 66.25L75.79 64.42L75.95 66.32" +
  "L77.88 67.39L80.12 76.91L79.32 78.05L78.04 74.01L77.71 76.53L79.48 78.43" +
  "L80.29 78.43L80.77 77.44L83.34 82.69L83.98 82.08L84.14 83.3L85.11 82.69" +
  "L85.11 84.52L86.71 86.42L85.75 87.64L86.23 89.16L87.19 90.22L88.48 90.07" +
  "L91.85 94.79L91.85 95.62L90.89 95.93L88.8 93.72L87.52 93.49L86.71 95.02" +
  "L89.44 95.09L91.85 98.44L91.85 99.65L92.01 98.74L93.78 100.03L94.58 102.09" +
  "L94.58 104.14L93.94 104.97L94.91 106.42L94.42 107.1L95.55 106.72" +
  "L95.87 109.23L96.67 106.27L97.32 106.72L99.4 112.95L99.24 123.51Z";

export const MANNAR =
  "M2.68 34.15L2.2 33.92L2.04 33.46L2.04 33.08L2.68 32.85L4.77 32.85" +
  "L6.54 33.31L8.47 34.07L10.24 35.14L11.68 36.59L11.04 36.44L9.75 35.83" +
  "L8.95 35.68L11.04 38.04L11.36 38.73L10.4 38.57L9.59 38.04L8.79 37.2" +
  "L8.31 36.97L6.54 35.29L4.77 34.53L3.65 34.23L2.68 34.15Z";

export const DELFT =
  "M3.49 14.91L3.17 15.29L2.68 15.59L1.56 15.67L0.6 15.29L0.11 14.75" +
  "L0.11 12.92L0.27 12.46L0.6 12.46L1.08 13.38L1.72 13.61L2.68 13.68" +
  "L3.01 13.84L3.49 14.91Z";

export const JAFFNA_ISLANDS =
  "M10.88 9.63L10.08 9.1L9.43 8.1L8.31 5.89L8.79 5.12L8.95 4.13L9.27 3.36" +
  "L10.24 3.14L10.72 3.29L10.72 3.67L10.56 4.21L10.56 6.04L10.72 6.42" +
  "L11.36 6.88L12.16 6.81L12.32 6.96L12.32 7.65L12.48 7.95L14.25 8.87" +
  "L14.41 9.33L14.09 9.63L13.61 9.63L12.16 9.1L11.36 9.56L10.88 9.63Z";

export const ISLAND_PATH = MAINLAND + MANNAR + DELFT + JAFFNA_ISLANDS;

/**
 * Every place named in lib/regions, all 31, projected through the same
 * Mercator as the coastline and expressed as % of the container. The nine
 * that were pins before keep their checked positions; the rest come from their
 * latitude and longitude through a fit to those nine (residuals under 0.5%).
 * Each point was checked against the coastline by point-in-polygon, with a
 * 0.5 viewBox-unit tolerance for the coastal ones, because a coastline
 * simplified at ~1.3px cannot adjudicate whether a beach town is on the beach.
 * Mannar is the town on Mannar island, so its point sits on the island.
 *
 * Keyed by the place's name exactly as lib/regions spells it. A place added
 * there with no entry here has no pin until someone projects it; it still has
 * its chip in the card. A pin is a claim about where a thing is.
 *
 * `label` is where the name sits when the place's region is open:
 * [dx, dy] in px from the pin, and which side of that point the text runs
 * ("l" ends there, "r" starts there, "c" is centred on it). Labels further
 * than a few px from their pin get a leader line. The offsets were laid out
 * cluster by cluster (the hills, the south coast) so no two names in one
 * region overlap or cover a pin, on a phone and on desktop. All stay inside
 * the map box but one: the south coast pins sit 3-5px apart on a phone, so
 * Mirissa's name hangs just below the shore, in the sea, in the band the
 * legend's margin keeps clear for it.
 */
export type Align = "l" | "r" | "c";
export const PLACE_PINS: Record<string, { x: number; y: number; label: [number, number, Align] }> = {
  // Cultural Triangle
  Anuradhapura: { x: 33.9, y: 39.3, label: [0, -13, "c"] },
  Habarana: { x: 48.9, y: 46.3, label: [6, -10, "r"] },
  Sigiriya: { x: 49.4, y: 48.1, label: [-7, -4, "l"] },
  Dambulla: { x: 44.6, y: 50.7, label: [-7, 5, "l"] },
  Polonnaruwa: { x: 60.1, y: 48.7, label: [7, 2, "r"] },
  // Hill Country
  Kandy: { x: 43.7, y: 65.1, label: [-7, 0, "l"] },
  "Nuwara Eliya": { x: 50.7, y: 73.8, label: [-8, -6, "l"] },
  "Horton Plains": { x: 51.3, y: 77.6, label: [-12, 12, "l"] },
  Ella: { x: 62.2, y: 75.9, label: [7, -5, "r"] },
  Haputale: { x: 58.2, y: 78.4, label: [8, 14, "r"] },
  // South Coast
  Galle: { x: 25.3, y: 96.7, label: [-6, -1, "l"] },
  Unawatuna: { x: 26.7, y: 97.6, label: [-2, -22, "c"] },
  Weligama: { x: 34.7, y: 98.5, label: [14, -20, "r"] },
  Mirissa: { x: 35.9, y: 99.3, label: [2, 12, "c"] },
  Tangalle: { x: 51, y: 97.3, label: [7, 2, "r"] },
  // The Wild South
  Udawalawe: { x: 55.1, y: 85.9, label: [-7, -3, "l"] },
  Yala: { x: 82.5, y: 88.5, label: [7, 0, "r"] },
  Tissamaharama: { x: 72.9, y: 90.8, label: [-6, -4, "l"] },
  Bundala: { x: 71.2, y: 92.9, label: [-7, 5, "l"] },
  // East Coast
  Trincomalee: { x: 69.7, y: 32.3, label: [-7, 0, "l"] },
  Pasikuda: { x: 85.1, y: 49, label: [-7, 0, "l"] },
  Batticaloa: { x: 91.3, y: 54.4, label: [-7, 2, "l"] },
  "Arugam Bay": { x: 97.3, y: 76.6, label: [-7, 0, "l"] },
  // West Coast & Colombo
  Kalpitiya: { x: 4.8, y: 41.4, label: [7, 0, "r"] },
  Negombo: { x: 8.2, y: 67.3, label: [7, 0, "r"] },
  Colombo: { x: 9.3, y: 74.4, label: [7, 0, "r"] },
  Bentota: { x: 15.4, y: 87.1, label: [7, 0, "r"] },
  // The North
  Jaffna: { x: 16.7, y: 4.9, label: [7, -2, "r"] },
  Delft: { x: 1.7, y: 8.7, label: [7, 0, "r"] },
  Mannar: { x: 10.6, y: 21.8, label: [7, 0, "r"] },
  Wilpattu: { x: 16.2, y: 35.6, label: [7, 0, "r"] },
};
