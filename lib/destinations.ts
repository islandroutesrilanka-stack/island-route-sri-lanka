import { commonsPlaces, commonsPlaceAsset } from "./media/commons";
import { regions } from "./regions";
import { placeSlug, regionPlaces } from "./region-places";

export type Destination = {
  slug: string;
  name: string;
  region: string;
  headline: string;
  description: string;
  bestFor: string[];
  bestTime: string;
  highlights: string[];
  image: string;
};

export const destinations: Destination[] = [
  {
    slug: "sigiriya",
    name: "Sigiriya",
    region: "Cultural Triangle",
    headline: "A palace in the sky, painted fifteen centuries ago",
    description:
      "Rising two hundred metres above jungle canopy, the Lion Rock is Sri Lanka's single most extraordinary sight — a 5th-century royal citadel of frescoes, mirror walls and water gardens. Base yourself here for Dambulla's cave temples, Minneriya's elephants and slow village life among the paddies.",
    bestFor: ["History", "Sunrise climbs", "Wildlife nearby"],
    bestTime: "Year-round · driest Jan–Sep",
    highlights: ["Sigiriya Rock Fortress", "Pidurangala sunrise viewpoint", "Dambulla cave temples", "Minneriya elephant gathering"],
    image: "/images/destinations/sigiriya-rock-pidurangala.webp",
  },
  {
    slug: "kandy",
    name: "Kandy",
    region: "Hill Country",
    headline: "The last royal city, wrapped around a sacred lake",
    description:
      "Home to the Temple of the Sacred Tooth Relic and gateway to the highlands, Kandy blends devotion, colonial architecture and misty hills. Time your visit for evening puja at the temple, then lose an afternoon in the Peradeniya Royal Botanical Gardens.",
    bestFor: ["Culture", "Temples", "Gardens"],
    bestTime: "Dec–Apr · Esala Perahera in Jul/Aug",
    highlights: ["Temple of the Sacred Tooth", "Peradeniya Botanical Gardens", "Kandy Lake loop", "Highland railway departure point"],
    image: "/images/destinations/kandy-temple-of-the-tooth-exterior.webp",
  },
  {
    slug: "ella",
    name: "Ella",
    region: "Hill Country",
    headline: "Cloud forests, waterfalls and the world's prettiest railway",
    description:
      "A laid-back mountain village strung between two peaks, Ella is hiking trails at dawn, café culture by noon and train-spotting at the Nine Arch Bridge in between. The Kandy–Ella railway finale is the most beautiful stretch of track in Asia.",
    bestFor: ["Hiking", "Train rides", "Café culture"],
    bestTime: "Jan–Sep",
    highlights: ["Nine Arch Bridge", "Little Adam's Peak", "Ella Rock hike", "Rawana Falls"],
    image: "/images/destinations/nine-arch-bridge-blue-train.webp",
  },
  {
    slug: "nuwara-eliya",
    name: "Nuwara Eliya",
    region: "Hill Country",
    headline: "Little England, two thousand metres up",
    description:
      "Rose gardens, Tudor cottages and lake mists — Sri Lanka's highest town is the heart of Ceylon tea country. Tour a working factory, sip single-estate brews where they're grown, and hike the otherworldly Horton Plains plateau to World's End.",
    bestFor: ["Tea estates", "Cool climate", "Colonial charm"],
    bestTime: "Feb–May · Apr 'season' festivities",
    highlights: ["Tea factory tours & tastings", "Horton Plains & World's End", "Gregory Lake", "Ramboda & Devon Falls"],
    /* Was a remote Unsplash URL of anonymous "misty hills" — hotlinked, so it
       failed intermittently, and unverified, so DestinationCard's gate hid it
       when it didn't. This is Nuwara Eliya itself, self-hosted. */
    image: commonsPlaces["Nuwara Eliya"].src,
  },
  {
    slug: "yala",
    name: "Yala",
    region: "The Wild South",
    headline: "Leopard country — the island at its wildest",
    description:
      "Yala National Park has one of the highest recorded leopard densities anywhere, sharing its lagoons and rock outcrops with elephants, sloth bears, crocodiles and painted storks. Dawn drives give the best light and sightings; we arrange private jeeps only.",
    bestFor: ["Leopards", "Photography", "Big wildlife"],
    bestTime: "Feb–Jul · park may close Sep–Oct",
    highlights: ["Private dawn game drives", "Leopard & sloth bear tracking", "Coastal dunes & lagoons", "Bundala birdlife nearby"],
    image: "/images/destinations/yala-leopard-track.webp",
  },
  {
    slug: "galle",
    name: "Galle",
    region: "South Coast",
    headline: "A 17th-century Dutch fort, alive with cafés and craft",
    description:
      "Inside Galle Fort's ramparts, cinnamon-scented lanes hide boutique hotels, galleries and rooftop bars. Beyond the walls: stilt fishermen, turtle beaches, and jungle-backed bays like Unawatuna and Dalawella with its famous palm swing.",
    bestFor: ["Boutique stays", "History", "Beaches nearby"],
    bestTime: "Nov–Apr",
    highlights: ["Rampart sunset walk", "Dutch-era architecture", "Unawatuna & Jungle Beach", "Koggala stilt fishermen"],
    image: "/images/destinations/galle-fort-aerial.webp",
  },
  {
    slug: "mirissa",
    name: "Mirissa",
    region: "South Coast",
    headline: "Blue whales at breakfast, beach bonfires by night",
    description:
      "A crescent of golden sand famous for the biggest animals that have ever lived — blue whales cruise offshore from November to April. Add Coconut Tree Hill at sunrise, snorkelling with turtles, and some of the island's best seafood.",
    bestFor: ["Whale watching", "Beach life", "Seafood"],
    bestTime: "Nov–Apr",
    highlights: ["Blue whale excursions", "Coconut Tree Hill", "Turtle snorkelling", "Secret Beach coves"],
    image: "/images/packages/mirissa-coconut-tree-hill-palms.webp",
  },
  {
    slug: "arugam-bay",
    name: "Arugam Bay",
    region: "East Coast",
    headline: "One of the world's great right-hand point breaks",
    description:
      "From May to September the east coast wakes up: Main Point peels for hundreds of metres, and a barefoot village of surf camps and juice bars hums beneath the palms. Rest days mean lagoon safaris, Kumana's wild elephants and empty golden beaches.",
    bestFor: ["Surfing", "Beach village vibes", "East-coast season"],
    bestTime: "May–Sep",
    highlights: ["Main Point & Whiskey Point", "Peanut Farm & Elephant Rock", "Kumana National Park", "Pottuvil lagoon safari"],
    image: "/photography/arugam-bay.jpg",
  },
  {
    slug: "colombo",
    name: "Colombo",
    region: "West Coast & Colombo",
    headline: "Temples, tuk-tuks and a fast-rising food scene",
    description:
      "Most journeys begin or end in the capital — give it a day. Colonial-era Fort and Pettah's bazaars, Gangaramaya Temple, Galle Face Green at sunset, and a dinner scene that now rivals any city in South Asia.",
    bestFor: ["City culture", "Food", "First/last nights"],
    bestTime: "Year-round",
    highlights: ["Gangaramaya Temple", "Pettah markets", "Galle Face sunset", "Independence Square"],
    /*
      Was empty after `cityLights` — a generic night cityscape — was withdrawn
      as not Sri Lanka. Now a verified photograph: the Lotus Tower is Colombo's
      one unmistakable landmark, so this slot no longer needs the honest-but-
      empty contour treatment. See `media.colomboLotusTower`.
    */
    image: "/photography/colombo-lotus-tower.jpg",
  },
  /*
    Batch 1 of the place guides. The copy is built only from what the repo
    already says about each place (lib/region-places.ts notes, lib/itineraries.ts
    and lib/journeys.ts days), and the photographs are the located Commons
    assets in lib/media/commons.ts. The live `destinations` rows are what
    actually publish these: until each row's headline is filled in, the page
    stays unpublished there and this seed only feeds builds without Supabase.
  */
  {
    slug: "dambulla",
    name: "Dambulla",
    region: "Cultural Triangle",
    headline: "Five painted caves under one overhanging rock",
    description:
      "Some 150 Buddha images and the finest surviving temple murals on the island, painted end to end across five caves sheltered beneath a granite overhang. The golden temple at the foot of the hill is modern; everything worth the climb is above it. Come in the late afternoon, after a morning on Sigiriya, when the light comes in low.",
    bestFor: ["History", "Temple art", "Pairs with Sigiriya"],
    bestTime: "Year-round · driest Jan–Sep",
    highlights: ["Five painted cave temples", "Some 150 Buddha images", "Temple murals painted end to end", "Late-afternoon light, after Sigiriya"],
    image: commonsPlaces.Dambulla.src,
  },
  {
    slug: "polonnaruwa",
    name: "Polonnaruwa",
    region: "Cultural Triangle",
    headline: "The medieval capital, seen by bicycle",
    description:
      "Compact enough to cover on two wheels or on foot: royal audience halls, a man-made sea, and the serene colossi of Gal Vihara cut straight from the granite face. It is an easy day from a Sigiriya or Habarana base, about an hour each way, with an optional elephant safari at Minneriya or Kaudulla on the drive back.",
    bestFor: ["History", "Cycling", "Elephants nearby"],
    bestTime: "Year-round · driest Jan–Sep",
    highlights: ["Gal Vihara rock-cut Buddhas", "The royal audience halls", "The man-made sea", "Minneriya or Kaudulla elephant safari"],
    image: commonsPlaces.Polonnaruwa.src,
  },
  {
    slug: "udawalawe",
    name: "Udawalawe",
    region: "The Wild South",
    headline: "Elephants in numbers, in any month",
    description:
      "Open grassland around a great reservoir, where elephant herds are close to certain whatever the season: the surest big-game outing on the island. Go for the last two hours of light, when the elephants come down to the water, and add the feeding at the Elephant Transit Home. The park sits two hours from Yala, on the way back toward the airport.",
    bestFor: ["Elephants", "Safari", "Last stop before a flight"],
    bestTime: "Year-round",
    highlights: ["Afternoon game drive by private jeep", "Elephant Transit Home feeding", "The Udawalawe reservoir", "Herds at the water in the last light"],
    image: commonsPlaces.Udawalawe.src,
  },
  {
    slug: "weligama",
    name: "Weligama",
    region: "South Coast",
    headline: "The long, shallow bay where most people learn to surf",
    description:
      "A wide sweep of sand and gentle, even waves that teach half the island to surf, with the breaks at Midigama and Hiriketiya a short drive along the coast. The stilt fishermen of the Koggala coast are just along the road. These days they are as much performance as livelihood, and it is worth knowing that before you go.",
    bestFor: ["Learning to surf", "Surf trips", "Beach stays"],
    bestTime: "Nov–Apr · surf season",
    highlights: ["First surf lessons in the bay", "Midigama and Hiriketiya breaks", "Koggala stilt fishermen", "Mirissa's whale boats next door"],
    image: commonsPlaces.Weligama.src,
  },
  {
    slug: "unawatuna",
    name: "Unawatuna",
    region: "South Coast",
    headline: "A sheltered bay ten minutes past Galle",
    description:
      "A horseshoe of sand, calm enough to swim all season, with Jungle Beach and the peace pagoda a short climb over the headland. Galle Fort is ten minutes away, so the ramparts at sunset make an easy evening out.",
    bestFor: ["Swimming", "Beach stays", "Near Galle"],
    bestTime: "Nov–Apr",
    highlights: ["Swimming in the sheltered bay", "Jungle Beach", "The peace pagoda on the headland", "Galle Fort, ten minutes away"],
    image: commonsPlaces.Unawatuna.src,
  },
  {
    slug: "negombo",
    name: "Negombo",
    region: "West Coast & Colombo",
    headline: "Twenty minutes from the airport, and a world softer than it",
    description:
      "A Dutch canal, a beach lined with fishing catamarans, and the morning fish auction held on the sand. It is the closest coast to the terminal, so a late arrival or an early flight costs you almost nothing in road time: the easiest first or last night of a Sri Lanka route.",
    bestFor: ["First/last nights", "Fishing culture", "Near the airport"],
    bestTime: "Year-round",
    highlights: ["The Dutch canal", "Fishing catamarans on the beach", "The morning fish auction on the sand", "Negombo lagoon"],
    image: commonsPlaces.Negombo.src,
  },
];

export const getDestination = (slug: string) =>
  destinations.find((d) => d.slug === slug);

/**
 * A destination is a *guide* — its own page at /destinations/<slug>, a grid
 * card and a sitemap entry — only once it has a headline. Rows without one are
 * explorer-only places: editable in admin (photo, copy, season), shown as cards
 * in the region explorer, but never published as a thin page. Filling in the
 * Headline in admin is the single switch that promotes a place to a guide.
 */
export const isGuide = (d: Pick<Destination, "headline">) =>
  d.headline.trim() !== "";

/**
 * Every place in `regions[].places` that has no guide yet, as a destination
 * record. This is the seed for those rows and the shape
 * scripts/sync-destinations.mjs inserts into Supabase: copy from
 * lib/region-places.ts, photograph from lib/media/commons.ts, headline blank.
 */
export const placeDestinations: Destination[] = regions.flatMap((r) =>
  r.places
    .filter((name) => !regionPlaces[name]?.destinationSlug)
    .map((name) => {
      const p = regionPlaces[name];
      return {
        slug: placeSlug(name),
        name,
        region: r.name,
        headline: "",
        description: p?.note ?? "",
        bestFor: [],
        bestTime: p?.season ?? "",
        highlights: [],
        image: commonsPlaceAsset(name)?.src ?? "",
      };
    }),
);

/** Guides and places together: the seed fallback for getAllDestinations(). */
export const allDestinations: Destination[] = [
  ...destinations,
  ...placeDestinations,
];
