import { activeConfig as c } from '@/config/active'
export function TrustStrip() {
  const stats = c.trustStrip.stats ?? []
  if (!stats.length) return null
  return (
    <div className="border-y border-white/10 bg-[var(--navy-800)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-6 py-4 text-sm text-white/70">
        {stats.map((s, i) => (
          <span key={i} className="flex items-center gap-8">
            {s}{i < stats.length - 1 && <span className="text-[var(--sky-500)]">•</span>}
          </span>
        ))}
      </div>
    </div>
  )
}
