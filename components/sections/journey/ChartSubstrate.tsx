/**
 * The nautical-chart backdrop for the Journey stage: a faint lat/long grid,
 * two contour-ring clusters, and a compass rose. Pure atmosphere — decorative
 * and aria-hidden, so it never reaches the accessibility tree. Drawn once, no
 * animation, negligible runtime cost.
 *
 * Covers its container (preserveAspectRatio slice) so it bleeds to the edges
 * at any viewport size. Position it with the passed className (e.g. inset-0).
 */
export function ChartSubstrate({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      role="presentation"
      data-testid="chart-substrate"
    >
      {/* lat/long graticule */}
      <g stroke="var(--sky-500)" strokeOpacity={0.1} strokeWidth={0.8} strokeDasharray="2 7">
        {[100, 200, 300, 400, 500, 600].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="1200" y2={y} />
        ))}
        {[150, 300, 450, 600, 750, 900, 1050].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="700" />
        ))}
      </g>

      {/* contour-ring clusters — depth soundings */}
      <g fill="none" stroke="var(--sky-500)" strokeOpacity={0.12} strokeWidth={0.9}>
        <circle cx="1000" cy="120" r="50" />
        <circle cx="1000" cy="120" r="86" />
        <circle cx="1000" cy="120" r="124" />
        <circle cx="170" cy="560" r="42" />
        <circle cx="170" cy="560" r="74" />
      </g>

      {/* compass rose, lower-right */}
      <g transform="translate(1108 596)" opacity={0.55}>
        <circle r="34" fill="none" stroke="var(--sky-500)" strokeOpacity={0.4} strokeWidth={1} />
        <circle r="26" fill="none" stroke="var(--sky-500)" strokeOpacity={0.25} strokeWidth={0.6} />
        {/* E-W needle (muted) */}
        <path d="M-30 0 L0 -4 L30 0 L0 4 Z" fill="var(--sky-500)" fillOpacity={0.45} />
        {/* N-S needle (gold north) */}
        <path d="M0 -30 L5 0 L0 30 L-5 0 Z" fill="var(--gold-400)" fillOpacity={0.75} />
      </g>
    </svg>
  )
}
