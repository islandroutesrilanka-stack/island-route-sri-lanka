import { PLATFORM_LABEL, REVIEW_PLATFORMS } from "./reviews";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "checkbox"
  | "date"
  | "select"
  | "lines" // string[] stored as jsonb, edited one-per-line
  | "json" // arbitrary jsonb, edited as JSON
  | "image"; // text URL with preview

export type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  /** Display text for select options, keyed by stored value. */
  optionLabels?: Record<string, string>;
  /** Initial value in the "new" form. */
  defaultValue?: string | boolean;
  required?: boolean;
  help?: string;
};

export type EntityConfig = {
  table: string;
  title: string;
  singular: string;
  description: string;
  /** column used as the row's display name in the list */
  labelKey: string;
  /** small secondary text in the list */
  subKey?: string;
  orderBy: string;
  hasPublished: boolean;
  /** Wording of the published toggle in the list. Default: Live / Hidden. */
  statusLabels?: { on: string; off: string };
  fields: FieldDef[];
};

export const entities: Record<string, EntityConfig> = {
  tours: {
    table: "tours",
    title: "Tours & Packages",
    singular: "tour",
    description: "Day tours, multi-day journeys and safaris shown on the site.",
    labelKey: "title",
    subKey: "category",
    orderBy: "sort",
    hasPublished: true,
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "URL slug", type: "text", required: true, help: "lowercase-with-dashes, unique" },
      { key: "category", label: "Category", type: "select", options: ["Day Tour", "Multi-Day", "Safari"], required: true },
      { key: "duration", label: "Duration", type: "text", help: "e.g. 7 days · 6 nights" },
      { key: "image", label: "Cover image URL", type: "image" },
      { key: "excerpt", label: "Short description", type: "textarea" },
      { key: "highlights", label: "Highlights (one per line)", type: "lines" },
      { key: "includes", label: "What's included (one per line)", type: "lines" },
      { key: "itinerary", label: "Itinerary (JSON)", type: "json", help: '[{"day":"Day 1","title":"…","detail":"…"}] — leave empty for day tours' },
      { key: "featured", label: "Featured on homepage", type: "checkbox" },
      { key: "sort", label: "Sort order", type: "number" },
    ],
  },
  destinations: {
    table: "destinations",
    title: "Destinations",
    singular: "destination",
    description:
      "Every place on /destinations. A place with a Headline gets its own guide page and sitemap entry; leave Headline blank to keep it as a region-explorer card only.",
    labelKey: "name",
    subKey: "region",
    orderBy: "sort",
    hasPublished: true,
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "slug", label: "URL slug", type: "text", required: true },
      { key: "region", label: "Region", type: "text" },
      {
        key: "headline",
        label: "Headline",
        type: "text",
        help: "Fill in to publish a guide page at /destinations/<slug>. Blank = explorer card only (no page, not in the sitemap).",
      },
      { key: "description", label: "Description", type: "textarea" },
      { key: "best_for", label: "Best for (one per line)", type: "lines" },
      { key: "best_time", label: "Best time to visit", type: "text" },
      { key: "highlights", label: "Highlights (one per line)", type: "lines" },
      { key: "image", label: "Image URL", type: "image" },
      { key: "sort", label: "Sort order", type: "number" },
    ],
  },
  services: {
    table: "services",
    title: "Services",
    singular: "service",
    description: "The nine core services listed on the Services page.",
    labelKey: "name",
    subKey: "tagline",
    orderBy: "sort",
    hasPublished: true,
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "slug", label: "URL slug", type: "text", required: true },
      { key: "tagline", label: "Tagline", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "image", label: "Image URL", type: "image" },
      { key: "icon", label: "Icon", type: "select", options: ["plane", "steering", "car", "sun", "map", "binoculars", "waves", "hotel", "route"] },
      { key: "sort", label: "Sort order", type: "number" },
    ],
  },
  vehicles: {
    table: "vehicles",
    title: "Fleet / Vehicles",
    singular: "vehicle",
    description: "Vehicles shown on the Fleet page and assignable to bookings.",
    labelKey: "name",
    subKey: "category",
    orderBy: "sort",
    hasPublished: true,
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "slug", label: "URL slug", type: "text", required: true },
      { key: "category", label: "Category line", type: "text", help: "e.g. Comfort · 3 adults, or a family with children" },
      { key: "passengers", label: "Max passengers", type: "number" },
      { key: "luggage", label: "Luggage", type: "text" },
      { key: "features", label: "Features (one per line)", type: "lines" },
      { key: "ideal_for", label: "Ideal for", type: "text" },
      { key: "image", label: "Image URL", type: "image" },
      { key: "sort", label: "Sort order", type: "number" },
    ],
  },
  drivers: {
    table: "drivers",
    title: "Drivers",
    singular: "driver",
    description: "Your chauffeur-guides — assignable to bookings, with availability tracking. Not shown publicly.",
    labelKey: "name",
    subKey: "phone",
    orderBy: "name",
    hasPublished: false,
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "phone", label: "Phone / WhatsApp", type: "text" },
      { key: "languages", label: "Languages (one per line)", type: "lines" },
      { key: "notes", label: "Notes", type: "textarea" },
      { key: "active", label: "Active", type: "checkbox" },
    ],
  },
  reviews: {
    table: "reviews",
    title: "Reviews",
    singular: "review",
    description:
      "Guest reviews on /about#reviews and the review rails. Only Live reviews show; Google reviews arrive on their own and are never stored here. Paste reviews word for word, and only with the guest's permission or from a public post.",
    labelKey: "name",
    subKey: "trip",
    orderBy: "sort",
    hasPublished: true,
    statusLabels: { on: "Live", off: "Draft" },
    fields: [
      {
        key: "source_platform",
        label: "Platform",
        type: "select",
        required: true,
        defaultValue: "direct",
        options: [...REVIEW_PLATFORMS],
        optionLabels: PLATFORM_LABEL,
      },
      { key: "name", label: "Guest name", type: "text", required: true },
      { key: "country", label: "Country", type: "text" },
      {
        key: "trip",
        label: "Journey taken",
        type: "text",
        help: "e.g. Winter Sun · 7 days, or Colombo airport → Mirissa",
      },
      { key: "rating", label: "Rating (1–5)", type: "number", required: true, defaultValue: "5" },
      { key: "review_date", label: "Review date", type: "date" },
      { key: "text", label: "Review text", type: "textarea", required: true },
      {
        key: "source_url",
        label: "Original review link",
        type: "text",
        help: "https:// link to the review where it was posted. The card links to it.",
      },
      { key: "featured", label: "Featured (shown first)", type: "checkbox" },
      {
        key: "published",
        label: "Live on the site (untick to keep as a draft)",
        type: "checkbox",
        defaultValue: true,
      },
      { key: "sort", label: "Sort order", type: "number" },
    ],
  },
  posts: {
    table: "posts",
    title: "Blog / Journal",
    singular: "post",
    description: "Travel guides and stories — great for SEO.",
    labelKey: "title",
    subKey: "date",
    orderBy: "date",
    hasPublished: true,
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "URL slug", type: "text", required: true },
      { key: "excerpt", label: "Excerpt", type: "textarea" },
      { key: "date", label: "Date", type: "date" },
      { key: "read_time", label: "Read time", type: "text", help: "e.g. 6 min read" },
      { key: "image", label: "Cover image URL", type: "image" },
      { key: "sections", label: "Content sections (JSON)", type: "json", help: '[{"heading":"Optional heading","body":"Paragraph text"}]' },
    ],
  },
  gallery: {
    table: "gallery",
    title: "Gallery",
    singular: "image",
    description: "Photos shown in the gallery page, filterable by category.",
    labelKey: "caption",
    subKey: "category",
    orderBy: "sort",
    hasPublished: true,
    fields: [
      { key: "src", label: "Image URL", type: "image", required: true },
      { key: "caption", label: "Caption", type: "text" },
      { key: "category", label: "Category", type: "select", options: ["Beaches", "Wildlife", "Hills", "Culture", "Surf", "Journeys"] },
      { key: "sort", label: "Sort order", type: "number" },
    ],
  },
};
