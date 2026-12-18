/**
 * The "journey" overlay for the island mark: the wave, then the road, then the
 * sun. It sits exactly over brand-mark-transparent.png (same 160x200 viewBox),
 * so each light traces a shape that is already drawn in the PNG underneath.
 * All motion is CSS in globals.css (.brand-journey); it is hidden under
 * prefers-reduced-motion, which leaves the plain mark.
 *
 * `id` keeps the gradient id unique when the header and footer both render it.
 */
const WAVE =
  "M8.3 193.1C10.2 192.6 16.4 192.8 20 190C23.6 187.2 27.1 179.7 30 176.5C32.9 173.3 35.4 171.8 37.5 170.6C39.6 169.4 40.4 169.1 42.5 169.1C44.6 169.1 48.1 169.6 50 170.6C51.9 171.6 53.4 173.9 53.6 175C53.8 176.1 52.3 176.6 51 177C49.7 177.4 46.9 176.6 45.6 177.5C44.3 178.4 42.9 180.8 43 182.5C43.1 184.2 44.7 186.9 46 188C47.3 189.1 48.7 189.3 50.6 189C52.5 188.7 55.3 187.7 57.5 186C59.7 184.3 61.7 182 63.8 178.8C65.9 175.6 68 170.1 70 166.9C72 163.7 73.5 161.2 76 159.4C78.5 157.6 82.2 156.3 85 156C87.8 155.7 90.5 156.3 92.5 157.5C94.5 158.7 96.5 161.3 96.9 163C97.3 164.7 96.2 167 95 167.5C93.8 168 91.6 165.4 90 166C88.4 166.6 85.9 168.6 85.5 171C85.1 173.4 85.9 178.4 87.5 180.6C89.1 182.8 91.7 183.7 95 184C98.3 184.3 103.3 183.6 107.5 182.5C111.7 181.4 115.9 179 120 177.5C124.1 176 129.9 174.2 131.9 173.5";
const ROAD =
  "M96 180C96.7 179.3 98.5 177.7 100 176C101.5 174.3 103.5 172 105 170C106.5 168 108 166 109 164C110 162 110.6 159.7 111 158C111.4 156.3 111.5 155.2 111.5 154C111.5 152.8 111.4 152 111.1 151C110.8 150 110.4 149 109.9 148C109.4 147 108.7 146 107.9 145C107.1 144 106.1 143 105.1 142C104.1 141 103.1 140 102 139C100.9 138 99.7 137 98.6 136C97.5 135 96.3 134 95.4 133C94.5 132 93.6 131 93 130C92.4 129 91.9 128 91.6 127C91.3 126 91.3 125 91.4 124C91.5 123 91.7 122 92.2 121C92.7 120 93.5 119 94.6 118C95.7 117 97.3 116 98.9 115C100.5 114 102.4 113 104 112C105.6 111 107.3 110 108.6 109C109.9 108 110.9 107 111.6 106C112.3 105 112.6 104 112.6 103C112.6 102 112.5 101 111.8 100C111.1 99 110 98 108.6 97C107.2 96 105 95 103.2 94C101.4 93 99.4 92 98 91C96.6 90 95.5 89 94.8 88C94 87 93.6 86 93.5 85C93.4 84 93.7 83 94.2 82C94.7 81 95.5 80 96.6 79C97.6 78 99.1 77 100.5 76C101.9 75 103.4 74.3 104.8 73C106.2 71.7 107.7 69.8 109 68C110.3 66.2 111.7 64 112.5 62C113.3 60 113.8 57 114 56";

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
          <stop offset="0" stopColor="#fff7d6" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#fde68a" stopOpacity="0.4" />
          <stop offset="1" stopColor="#f5c451" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Step 1: along the crest of both waves, left to right */}
      <g className="bj-wave">
        <path className="bj-glow" pathLength={100} d={WAVE} />
        <path className="bj-core" pathLength={100} d={WAVE} />
      </g>
      {/* Step 2: up the winding road to the sun */}
      <g className="bj-road">
        <path className="bj-glow" pathLength={100} d={ROAD} />
        <path className="bj-core" pathLength={100} d={ROAD} />
      </g>
      {/* Step 3: the sun blooms, then fades before the next loop */}
      <circle className="bj-sun" cx="114" cy="39" r="30" fill={`url(#${sun})`} />
    </svg>
  );
}
