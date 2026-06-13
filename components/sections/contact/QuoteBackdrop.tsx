// Decorative, non-interactive background system for the quote "command center":
// a radial blue glow, a faint map-grid graticule that fades at the edges, and a
// whisper of film noise. All aria-hidden and behind the content (z-0).
export function QuoteBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Radial blue glow, upper-right */}
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_78%_0%,rgba(47,111,168,0.45),transparent_70%)]" />
      {/* Cooler secondary glow, lower-left */}
      <div className="absolute inset-0 bg-[radial-gradient(45%_40%_at_8%_100%,rgba(90,159,212,0.18),transparent_70%)]" />
      {/* Map grid lines, masked to fade toward the edges */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
          maskImage: 'radial-gradient(ellipse 80% 65% at 50% 35%, #000 55%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 65% at 50% 35%, #000 55%, transparent 78%)',
        }}
      />
      {/* Film noise */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.04] mix-blend-soft-light">
        <filter id="quote-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#quote-noise)" />
      </svg>
    </div>
  )
}
