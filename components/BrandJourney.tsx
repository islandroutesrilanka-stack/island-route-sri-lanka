/**
 * The "journey" overlay for the island mark. It sits exactly over
 * brand-mark-transparent.png (same 160x200 viewBox), so every light traces a
 * shape already drawn in the PNG underneath:
 *   - the waves glow continuously, left to right;
 *   - a gold light climbs the winding road to the sun;
 *   - the sun bursts, and a highlight runs from the sun round both coasts of
 *     the island, meeting at the southern tip, then settles;
 *   - faint ray glints turn slowly round the sun the whole time.
 * All motion is CSS in globals.css (.brand-journey); it is hidden under
 * prefers-reduced-motion, which leaves the plain mark.
 *
 * Every surface it sits on is dark (the hero, the deep green scrolled header
 * and the footer), so the bright tones below are used everywhere.
 *
 * `id` keeps the gradient id unique when the header and footer both render it.
 */
const WAVE =
  "M8.3 193.1C10.2 192.6 16.4 192.8 20 190C23.6 187.2 27.1 179.7 30 176.5C32.9 173.3 35.4 171.8 37.5 170.6C39.6 169.4 40.4 169.1 42.5 169.1C44.6 169.1 48.1 169.6 50 170.6C51.9 171.6 53.4 173.9 53.6 175C53.8 176.1 52.3 176.6 51 177C49.7 177.4 46.9 176.6 45.6 177.5C44.3 178.4 42.9 180.8 43 182.5C43.1 184.2 44.7 186.9 46 188C47.3 189.1 48.7 189.3 50.6 189C52.5 188.7 55.3 187.7 57.5 186C59.7 184.3 61.7 182 63.8 178.8C65.9 175.6 68 170.1 70 166.9C72 163.7 73.5 161.2 76 159.4C78.5 157.6 82.2 156.3 85 156C87.8 155.7 90.5 156.3 92.5 157.5C94.5 158.7 96.5 161.3 96.9 163C97.3 164.7 96.2 167 95 167.5C93.8 168 91.6 165.4 90 166C88.4 166.6 85.9 168.6 85.5 171C85.1 173.4 85.9 178.4 87.5 180.6C89.1 182.8 91.7 183.7 95 184C98.3 184.3 103.3 183.6 107.5 182.5C111.7 181.4 115.9 179 120 177.5C124.1 176 129.9 174.2 131.9 173.5";
const ROAD =
  "M96 180C96.7 179.3 98.5 177.7 100 176C101.5 174.3 103.5 172 105 170C106.5 168 108 166 109 164C110 162 110.6 159.7 111 158C111.4 156.3 111.5 155.2 111.5 154C111.5 152.8 111.4 152 111.1 151C110.8 150 110.4 149 109.9 148C109.4 147 108.7 146 107.9 145C107.1 144 106.1 143 105.1 142C104.1 141 103.1 140 102 139C100.9 138 99.7 137 98.6 136C97.5 135 96.3 134 95.4 133C94.5 132 93.6 131 93 130C92.4 129 91.9 128 91.6 127C91.3 126 91.3 125 91.4 124C91.5 123 91.7 122 92.2 121C92.7 120 93.5 119 94.6 118C95.7 117 97.3 116 98.9 115C100.5 114 102.4 113 104 112C105.6 111 107.3 110 108.6 109C109.9 108 110.9 107 111.6 106C112.3 105 112.6 104 112.6 103C112.6 102 112.5 101 111.8 100C111.1 99 110 98 108.6 97C107.2 96 105 95 103.2 94C101.4 93 99.4 92 98 91C96.6 90 95.5 89 94.8 88C94 87 93.6 86 93.5 85C93.4 84 93.7 83 94.2 82C94.7 81 95.5 80 96.6 79C97.6 78 99.1 77 100.5 76C101.9 75 103.4 74.3 104.8 73C106.2 71.7 107.7 69.8 109 68C110.3 66.2 111.7 64 112.5 62C113.3 60 113.8 57 114 56";
/** Island border from the sun: down the east coast, and round the north and west coast. */
const COAST_EAST =
  "M116 56C116.7 57 118.6 59.8 120 62C121.4 64.2 123.1 67.2 124.5 69.5C125.9 71.8 127.2 74.2 128.5 75.5C129.8 76.8 131.3 76.4 132.5 77.2C133.7 78 134.8 79 135.5 80.5C136.2 82 136.4 84 136.8 86C137.2 88 137.7 90.5 138.2 92.5C138.7 94.5 139 96.5 139.8 98C140.6 99.5 141.9 100.4 142.8 101.8C143.8 103.2 144.7 105 145.5 106.5C146.3 108 146.6 109.2 147.5 110.5C148.4 111.8 149.9 112.8 151 114.5C152.1 116.2 153.3 118.3 154 120.5C154.7 122.7 154.9 125.1 155.4 127.5C155.9 129.9 156.6 132.5 156.8 135C157.1 137.5 156.9 140 156.9 142.6C156.9 145.2 157.2 147.8 156.8 150.5C156.4 153.2 155.5 156.2 154.6 159C153.7 161.8 152.8 164.5 151.5 167C150.2 169.5 148.4 171.8 146.5 173.8C144.6 175.8 142.2 177.5 140 179.2C137.8 180.9 135.5 182.5 133 184C130.5 185.5 127.8 186.8 125 188C122.2 189.2 119.3 189.9 116.5 190.9C113.7 191.9 110.9 193 108.3 194C105.7 195 103.2 196.3 101 196.8C98.8 197.3 96 197.1 95 197.2";
const COAST_WEST =
  "M99 33C98.1 32 95.3 28.9 93.5 27C91.7 25.1 90.2 22.8 88 21.6C85.8 20.4 82.6 20.1 80 20C77.4 19.9 74.1 19.8 72.5 21C70.9 22.2 70.1 24.9 70.5 27C70.9 29.1 73.8 31.2 75 33.5C76.2 35.8 77.4 38.5 77.6 41C77.8 43.5 77.2 46.4 76 48.5C74.8 50.6 72.4 53.1 70.5 53.6C68.6 54.1 66.4 51.6 64.6 51.4C62.8 51.2 60.5 51.7 59.6 52.6C58.8 53.5 58.6 55.7 59.5 56.8C60.4 57.9 63.3 58 65 59C66.7 60 68.8 61.2 69.5 63C70.2 64.8 69.9 67.8 69.4 70C69 72.2 67.5 74.5 66.8 76.5C66.1 78.5 65.9 80.3 65 82C64.1 83.7 62.7 84.7 61.6 86.4C60.5 88.2 59.1 90.3 58.6 92.5C58.1 94.7 58.2 97.2 58.4 99.5C58.6 101.8 59.2 103.8 59.6 106C60 108.2 60.6 110.3 61 112.5C61.4 114.7 61.5 116.8 61.7 119C61.9 121.2 62.1 123.7 62.4 126C62.7 128.3 63.1 130.6 63.3 133C63.5 135.4 63.6 138 63.8 140.5C64 143 64.2 145.4 64.4 148C64.6 150.6 64.7 153.4 65.2 156C65.7 158.6 66.5 160.8 67.3 163.5C68.1 166.2 69.3 169 70.3 172C71.3 175 72.2 178.8 73.2 181.6C74.2 184.4 75.1 186.7 76.6 188.6C78.1 190.5 80.3 191.9 82.3 193.1C84.3 194.3 86.4 194.9 88.5 195.6C90.6 196.3 93.9 196.9 95 197.2";
/** 12 slim spokes round the sun centre (114,39), between the disc and the ray tips. */
const RAYS =
  "M131.0 38.1L145.0 39.0L131.0 39.9ZM129.2 46.7L140.8 54.5L128.2 48.3ZM123.3 53.2L129.5 65.8L121.7 54.2ZM114.9 56.0L114.0 70.0L113.1 56.0ZM106.3 54.2L98.5 65.8L104.7 53.2ZM99.8 48.3L87.2 54.5L98.8 46.7ZM97.0 39.9L83.0 39.0L97.0 38.1ZM98.8 31.3L87.2 23.5L99.8 29.7ZM104.7 24.8L98.5 12.2L106.3 23.8ZM113.1 22.0L114.0 8.0L114.9 22.0ZM121.7 23.8L129.5 12.2L123.3 24.8ZM128.2 29.7L140.8 23.5L129.2 31.3Z";

export default function BrandJourney({ id }: { id: string }) {
  const sun = `bj-sun-${id}`;
  return (
    <svg
      aria-hidden
      className="brand-journey"
      viewBox="0 0 160 200"
      preserveAspectRatio="xMidYMid meet"
      focusable="false"
    >
      <defs>
        <radialGradient id={sun}>
          <stop className="bj-stop0" offset="0" stopColor="#fffbe8" stopOpacity="0.95" />
          <stop className="bj-stop1" offset="0.45" stopColor="#fde68a" stopOpacity="0.5" />
          <stop className="bj-stop2" offset="1" stopColor="#f5c451" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Always on: slow-turning ray glints */}
      <g className="bj-rays-pivot">
        <path className="bj-rays" d={RAYS} />
      </g>
      {/* Always on: light flowing along the crest of both waves */}
      <g className="bj-wave">
        <path className="bj-glow" pathLength={100} d={WAVE} />
        <path className="bj-core" pathLength={100} d={WAVE} />
      </g>
      {/* Step 1: up the winding road to the sun */}
      <g className="bj-road">
        <path className="bj-glow" pathLength={100} d={ROAD} />
        <path className="bj-core" pathLength={100} d={ROAD} />
      </g>
      {/* Step 2: the sun bursts... */}
      <circle className="bj-sun" cx="114" cy="39" r="30" fill={`url(#${sun})`} />
      <circle className="bj-burst" cx="114" cy="39" r="17" />
      {/* ...and the island outline lights up from the sun, both ways round */}
      <g className="bj-coast">
        <path className="bj-glow" pathLength={100} d={COAST_EAST} />
        <path className="bj-glow" pathLength={100} d={COAST_WEST} />
        <path className="bj-core" pathLength={100} d={COAST_EAST} />
        <path className="bj-core" pathLength={100} d={COAST_WEST} />
      </g>
    </svg>
  );
}
