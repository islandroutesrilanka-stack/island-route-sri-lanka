/**
 * The homepage slideshow that ships when the `hero_slides` setting is blank.
 *
 * Its own module so the admin's slideshow editor (a client component) can show
 * these defaults without importing lib/data, which reads the database.
 *
 * Only landscape photographs whose location is verified in the media registry.
 * Sigiriya is first and therefore the LCP image. Colombo is verified but
 * portrait (2:3) and is left out: a tall frame cropped to a 21:9 hero loses its
 * subject.
 */
export const DEFAULT_HERO_SLIDES: string[] = [
  "/images/destinations/sigiriya-rock-pidurangala.webp",
  "/images/destinations/nine-arch-bridge-blue-train.webp",
  "/photography/arugam-bay.jpg",
  "/images/packages/mirissa-coconut-tree-hill-palms.webp",
  "/images/destinations/yala-leopard-track.webp",
];
