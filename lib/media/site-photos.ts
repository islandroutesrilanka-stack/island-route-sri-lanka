import type { MediaAsset, MediaProvenance } from "./types";

/**
 * The site's own web-ready photography in /public/images.
 *
 * Every file here was colour-graded, cropped, capped at 1600px on the long
 * edge and saved as WebP with all EXIF and GPS data stripped. Number plates
 * are blurred, and frames that showed identifiable guests or animal contact
 * were left out of the selection.
 *
 * Two sources:
 *  - frames from the operator's own tours (provenance `original`), and
 *  - graded copies of photographs already in the registry. A graded copy
 *    inherits its source's provenance, so `buildSitePhotos` takes the registry
 *    in as an argument rather than importing it, which would be a cycle.
 *
 * Dimensions and blur placeholders were measured from the files themselves.
 */

type SourceKey =
  | "mirissaCoconutHill"
  | "arugamBay"
  | "yalaLeopard"
  | "kandyTempleMoat"
  | "galleFortStreet";

const own = (): MediaProvenance => ({
  kind: "original",
  photographer: "Island Route Sri Lanka",
  verifiedLocation: true,
});

export function buildSitePhotos(m: Record<SourceKey, MediaAsset>) {
  return {
    ellaNineArch: {
      src: "/images/destinations/ella-nine-arch-bridge.webp",
      alt: "A blue train crossing the Nine Arch Bridge at Demodara, near Ella, between jungle-covered hills",
      width: 1024,
      height: 1536,
      focal: "50% 55%",
      blurDataURL: "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAACwAQCdASoLABAAA4BaJZgCdADYwuGwAPjk5CT4ZXgk3AkdEDYQ+RAWiJqkzeL2oDOn1PHh6vi5bMENRYJghXSKOojBH3nUKjofCJQvYlogAAAA",
      depicts: "Nine Arch Bridge, Ella",
      provenance: own(),
    },
    sigiriyaSummit: {
      src: "/images/destinations/sigiriya-summit-gardens.webp",
      alt: "The water gardens and green plain seen from the summit of Sigiriya rock",
      width: 1600,
      height: 1200,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADwAQCdASoQAAwAA4BaJaACdAD0MNwvEAAA/t8dVbvzO4fTq+PEpxF/h2GBgbutiQ3GlYSOFEaf5BKFJFlLhctqRMk2dhiqLMFZVAAA",
      depicts: "Sigiriya, Cultural Triangle",
      provenance: own(),
    },
    sigiriyaLionPaws: {
      src: "/images/destinations/sigiriya-lion-paws.webp",
      alt: "The carved lion's paws at the stairway up Sigiriya rock",
      width: 1200,
      height: 1600,
      focal: "50% 60%",
      blurDataURL: "data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAABQAgCdASoMABAAA4BaJQBOgCKKV1paq2V6GAAA/mbTQZux9tLjlCsRD6S5hSBANgakzUV4vTR4LyOeLxZnUCPle1D5Zj+zb2BbW0AA",
      depicts: "Sigiriya, Cultural Triangle",
      provenance: own(),
    },
    elephantMotherCalf: {
      src: "/images/destinations/safari-elephant-mother-calf.webp",
      alt: "A wild elephant mother and calf grazing in open grassland",
      width: 1200,
      height: 1600,
      focal: "50% 55%",
      blurDataURL: "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADQAQCdASoMABAAA4BaJaACdADhmONY6AD9lI3j68zxHZnGZRxSYb/QJaKjQwJceAEnFkDrDegEFg0KjSLgcLk24UmUf0nhSkOyZ9VGAAA=",
      depicts: "Wild elephants on safari",
      provenance: own(),
    },
    elephantFamily: {
      src: "/images/destinations/safari-elephant-family.webp",
      alt: "A family of wild elephants moving through the scrub",
      width: 1200,
      height: 1600,
      focal: "50% 55%",
      blurDataURL: "data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAABQAgCdASoMABAAA4BaJagC7AD0unJlLZIZAAAA/CKi2zIVn4DTIsCsycMvsVH2uxKSNyPCWkWoTvR4lS9j+BXXsJsDbvtYac0g469O6PhoDryMj0UgQ+MYXGQotuAA",
      depicts: "Wild elephants on safari",
      provenance: own(),
    },
    rankothVehera: {
      src: "/images/destinations/polonnaruwa-rankoth-vehera.webp",
      alt: "The brick dome of the Rankoth Vehera stupa at Polonnaruwa",
      width: 1200,
      height: 1600,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAADwAQCdASoMABAAA4BaJZACdAEU+BA10YAA/psVxsEAs3h2snJH0vFsHec2L39zvLBDgFmr4dVejVXuoZxvoQ/FCSRPsw3D3R6yDYQg9THbhyDpexXnQjCggIAAAA==",
      depicts: "Rankoth Vehera, Polonnaruwa",
      provenance: own(),
    },
    vatadage: {
      src: "/images/destinations/polonnaruwa-vatadage.webp",
      alt: "The circular stone terrace of the Vatadage at Polonnaruwa",
      width: 1600,
      height: 1200,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAADQAQCdASoQAAwAA4BaJbAAAgciwnl1AAD9w7+Xzir7KIVWHpD6DozgT6Dv5Zjd0EUN7laZjCD7aNvJT5eNJK6k2uokoMY138QMwvd5r783erfqdAA=",
      depicts: "Vatadage, Polonnaruwa",
      provenance: own(),
    },
    galVihara: {
      src: "/images/destinations/gal-vihara-reclining-buddha.webp",
      alt: "The reclining Buddha carved into granite at Gal Vihara",
      width: 1600,
      height: 1200,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADQAQCdASoQAAwAA4BaJbACdADcTBH3AADgKyeTJGUuHxpO5WPuKLjPBead91mhb7KrLOCuOA7+JieCtFjW2wVZSyLHKCaF2gAAAA==",
      depicts: "Gal Vihara, Polonnaruwa",
      provenance: own(),
    },
    hillCountryTrain: {
      src: "/images/destinations/hill-country-mist-train.webp",
      alt: "A train winding through misty tea country in the hills",
      width: 1200,
      height: 1600,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAADwAQCdASoMABAAA4BaJZgAAth+wrx/KAAA/vOasfvTCR8NckP8XgDY+gLvLwCmtLh237jzQ/+qPbMbZ2hbBgAA",
      depicts: "Hill-country railway",
      provenance: own(),
    },
    riceAndCurry: {
      src: "/images/destinations/rice-and-curry-pots.webp",
      alt: "Clay pots of rice and curry laid out on a table",
      width: 1200,
      height: 1600,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAADwAQCdASoMABAAA4BaJbACdADXAWfZhQAA+2/oBzhJF1sJIQcvenK27PHGaiPCe/x2r9neQozowBieePnSJLKMU8jxxP5Fq51XxYhao8HCuJ9WtH4ZX2FY5QAAAA==",
      depicts: "Sri Lankan rice and curry",
      provenance: own(),
    },
    southCoastMirissa: {
      src: "/images/destinations/south-coast-mirissa.webp",
      alt: "Coconut palms on the headland above the sea at Mirissa",
      width: 1600,
      height: 1200,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAAAQAgCdASoQAAwAA4BaJbACdAENpj0GdsCAAM4aSQUfvaaLmknzPHCHnr1fxQPbxOU2sCPmAR+LHvkW0QRY0wyH2iQ+HDhrOdDsvnPHWmxBn6Z/3CJiyx8o71mdv79ZzWC8yJuZDgAAAA==",
      depicts: "Mirissa, South Coast",
      provenance: m.mirissaCoconutHill.provenance,
    },
    eastCoastArugam: {
      src: "/images/destinations/east-coast-arugam-bay.webp",
      alt: "The long beach and surf at Arugam Bay on the East Coast",
      width: 1600,
      height: 899,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAAAQAgCdASoQAAkAA4BaJYgCdAD6HWlJv/nAAM3xQwuOitsYhxTi7U+Ho0TNg516XwAyZji97Qbi5IOxHNeKCpDAAAA=",
      depicts: "Arugam Bay, East Coast",
      provenance: m.arugamBay.provenance,
    },
    yalaLeopard: {
      src: "/images/destinations/yala-leopard.webp",
      alt: "A leopard resting in Yala National Park",
      width: 1600,
      height: 906,
      focal: "50% 45%",
      blurDataURL: "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAADwAQCdASoQAAkAA4BaJZACdAEfwB3k/JAA9rkWCxsCGVRbwlSgDuLFUoHy4s5FDJiFNw7sL5vthtMvcB0RQAAA",
      depicts: "Yala National Park",
      provenance: m.yalaLeopard.provenance,
    },
    kandyTemple: {
      src: "/images/destinations/kandy-temple-of-the-tooth.webp",
      alt: "The Temple of the Sacred Tooth Relic beside the lake in Kandy",
      width: 1067,
      height: 1600,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAAAQAgCdASoLABAAA4BaJYwCdAEDfClxocCgAP6aHGmmvjyeHxO1HQIIdlFCnDN1bUy2JzerPpuWyeNf5Mb9Mp6py74idiM64QBqLC29Bnd5cMsu8YwAAA==",
      depicts: "Temple of the Tooth, Kandy",
      provenance: m.kandyTempleMoat.provenance,
    },
    galleFort: {
      src: "/images/destinations/galle-fort.webp",
      alt: "A street of colonial houses inside Galle Fort",
      width: 1600,
      height: 1066,
      focal: "50% 50%",
      blurDataURL: "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAABQAgCdASoQAAsAA4BaJYwC7AEXgP4x58jsUAAA/vNZmABC6D+ipzyMZ6GW8+CMTN3u9dVoOZ4tLzsXO76mE2Hxte0w197nYsoiQF85LQRf4AAA",
      depicts: "Galle Fort",
      provenance: m.galleFortStreet.provenance,
    },
    /* Package cards (Dec 2026): own frames, graded warm, 4:3 at 1440px. */
    packageSafari: {
      src: "/images/packages/safari-elephant-family-track.webp",
      alt: "A wild elephant family with a calf crossing a dirt safari track through tall grass",
      width: 1440,
      height: 1080,
      focal: "50% 55%",
      blurDataURL: "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAABQAgCdASoQAAwAA4BaJbACdAEQ5XWp+bMX9AAA/oQPpx2mMbQjJzvFpX8MZHW7Lu26fnjouJkN2GKW9MYqC2yBZTShYjVTXVWdxKkmO/XvvgMXZBt7CgHdatAAAA==",
      depicts: "Wild elephants on safari",
      provenance: own(),
    },
    packageHillTrain: {
      src: "/images/packages/hill-country-train-mist-curve.webp",
      alt: "A blue hill-country train curving through misty eucalyptus forest, seen from an open carriage door",
      width: 1440,
      height: 1080,
      focal: "40% 50%",
      blurDataURL: "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAAAQAgCdASoQAAwAA4BaJaAC7AEfN2PnjryAAPzqohk+NEKhX6fjfXg7FolDGH+eBVificblhlfA82/p+qTfZWNQTkbG8mT8YYZJqyZ5glM+IAAA",
      depicts: "Hill-country railway",
      provenance: own(),
    },
    packageSigiriyaView: {
      src: "/images/packages/sigiriya-summit-view.webp",
      alt: "The view from the summit of Sigiriya over its ancient pool and an unbroken sweep of forest to the hills",
      width: 1440,
      height: 1080,
      focal: "50% 60%",
      blurDataURL: "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADwAQCdASoQAAwAA4BaJaACdAEPDvrTKmAA/uqm2KlWHPV/XG+Bnq/F+UCm0UOM9yd/ACxlnxO+5G6lb64XLYmYOT4dwD/GfREBnqAAAAA=",
      depicts: "Sigiriya, Cultural Triangle",
      provenance: own(),
    },
    packageMirissaPalms: {
      src: "/images/packages/mirissa-coconut-tree-hill-palms.webp",
      alt: "A traveller seen from behind on the red earth of Coconut Tree Hill, Mirissa, looking out over palms to the sea",
      width: 1440,
      height: 1080,
      focal: "50% 60%",
      blurDataURL: "data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADQAQCdASoQAAwAA4BaJbACdADLtgLoMAD928G0tzV8Ibz2JQXR4H8VXQMCBsrLciCGAsZVxvLb4rZz+dUcv0rzSXT8bxMAgYDeAAAA",
      depicts: "Coconut Tree Hill, Mirissa",
      provenance: own(),
    },
  } satisfies Record<string, MediaAsset>;
}

/**
 * A vehicle photograph, plus whether it is an illustration of the class rather
 * than a photograph of our own vehicle. Cards say so beneath the image.
 */
export type FleetPhoto = MediaAsset & {
  illustrative?: boolean;
  /** CC BY-SA and similar: the credit line the licence requires. */
  credit?: { author: string; license: string; url: string };
};

/**
 * Vehicle images by fleet slug.
 *
 * The four car, van and coach images are renders of the vehicle class, not
 * photographs of our own cars, and are labelled "illustrative" wherever they
 * appear. Replace each with a real photograph of the vehicle when one exists.
 * There is no image for the electric / hybrid SUV yet; its card uses a drawn
 * panel instead of a stand-in photograph.
 */
export const fleetPhotos: Record<string, FleetPhoto> = {
  "executive-sedan": {
    src: "/images/fleet/compact-suv-toyota-raize.webp",
    alt: "A compact SUV of the Toyota Raize type, shown for illustration",
    width: 1376,
    height: 768,
    focal: "50% 55%",
    blurDataURL: "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAADQAQCdASoQAAkAA4BaJQBOgB9DJmf9YAD2vbiQorqabXaOckq+LRkJstNV8rq+HQx2MnhU5VTmAKL5gDNGroWyJ0AU47IZ95zZ+lZQOBDKDdt8YAA=",
    illustrative: true,
    provenance: { kind: "cms", verifiedLocation: false },
  },
  "premium-suv": {
    src: "/images/fleet/crossover-mpv-honda.webp",
    alt: "A Honda crossover / mini van of the type in this tier, shown for illustration",
    width: 1600,
    height: 893,
    focal: "50% 55%",
    blurDataURL: "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAACwAQCdASoQAAkAA4BaJZgC7AEOTYngAP7q89nDA5wLwlG/W575Wuuv4/PJ4b03ESelbpDx7DKM6D/YHOT3t3HgWAAAAA==",
    illustrative: true,
    provenance: { kind: "cms", verifiedLocation: false },
  },
  "high-roof-van": {
    src: "/images/fleet/high-roof-van-toyota-hiace.webp",
    alt: "A Toyota HiAce high-roof tour van, shown for illustration",
    width: 1376,
    height: 768,
    focal: "50% 55%",
    blurDataURL: "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAACwAQCdASoQAAkAA4BaJYgC7ADY2f/oAP4LIWrdUlkAME9ac6i/y3OnNkciIYwRoGCSB3T5N1P7iPxk1D96gi67fRGINHUaYsG1j4/GkBMO1NAA",
    illustrative: true,
    provenance: { kind: "cms", verifiedLocation: false },
  },
  "mini-coach": {
    src: "/images/fleet/mini-coach.webp",
    alt: "A mini coach for larger groups, shown for illustration",
    width: 1600,
    height: 893,
    focal: "50% 55%",
    blurDataURL: "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADQAQCdASoQAAkAA4BaJbAC7AC9Wo/dhAD+9kYYFjVMd+YHMgi/cBJsxfDr2sfObbr2fEY++uGbrNZmzmgsQoeAArho5nkgC3jQAA==",
    illustrative: true,
    provenance: { kind: "cms", verifiedLocation: false },
  },
  "safari-jeep": {
    src: "/images/fleet/safari-jeep.webp",
    alt: "Open-top safari jeeps on a track in Yala National Park",
    width: 1600,
    height: 1065,
    focal: "50% 55%",
    blurDataURL: "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAAAwAgCdASoQAAsAA4BaJZACsAEPfxI/OZovAAD+TnsFOhdfAjGzUZF7TQXmI11Td+nhfB3diedMx/EEjL9Y8wvy4uGQlKXB4AA=",
    depicts: "Yala National Park",
    credit: {
      author: "Dan arndt",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Safari_-_Yala_NP.jpg",
    },
    provenance: {
      kind: "stock",
      source: "Wikimedia Commons (colour-graded, plates blurred)",
      url: "https://commons.wikimedia.org/wiki/File:Safari_-_Yala_NP.jpg",
      license: "CC BY-SA 4.0",
      verifiedLocation: true,
    },
  },
};

/** A vehicle's photograph, if we have one. */
export function fleetPhoto(slug: string | undefined): FleetPhoto | null {
  return (slug && fleetPhotos[slug]) || null;
}
