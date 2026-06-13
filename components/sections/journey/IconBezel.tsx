import type { Glyph } from './icons'

/**
 * An instrument-gauge bezel around a step glyph: a circular ring with a gold
 * index tick at 12 o'clock, echoing the chart's compass rose and route nodes.
 * The active step's bezel lights gold and gains a soft glow.
 *
 * Themeable end-to-end — every colour is a CSS var, so a tenant restyle flows
 * through automatically (the glow uses color-mix so it tracks --gold-400 too).
 */
export function IconBezel({
  icon: Icon,
  active = false,
  size = 56,
  className = '',
}: {
  icon: Glyph
  active?: boolean
  size?: number
  className?: string
}) {
  return (
    <span
      data-testid="icon-bezel"
      className={`relative inline-grid place-items-center rounded-full transition-[box-shadow] duration-500 ${className}`}
      style={{
        width: size,
        height: size,
        boxShadow: active
          ? '0 0 22px -4px color-mix(in srgb, var(--gold-400) 70%, transparent)'
          : 'none',
      }}
    >
      <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle
          cx="28"
          cy="28"
          r="25"
          fill={active ? 'var(--gold-400)' : 'var(--sky-500)'}
          fillOpacity={active ? 0.1 : 0.05}
        />
        <circle
          cx="28"
          cy="28"
          r="25"
          fill="none"
          stroke={active ? 'var(--gold-400)' : 'var(--navy-700)'}
          strokeWidth={active ? 1.8 : 1.4}
          className="transition-all duration-500"
        />
        {/* gold index tick at 12 o'clock */}
        <circle cx="28" cy="3.5" r={active ? 2.4 : 1.8} fill="var(--gold-400)" />
      </svg>
      <Icon
        size={Math.round(size * 0.4)}
        className={`relative transition-colors duration-500 ${
          active ? 'text-[var(--gold-400)]' : 'text-[var(--sky-300)]'
        }`}
        aria-hidden
      />
    </span>
  )
}
