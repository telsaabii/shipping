import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'

export function OriginCard() {
  const o = c.origin
  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-[var(--navy-900)]">
      <div className="bg-[#6ee0a0] px-3 py-1.5 text-[10px] font-extrabold tracking-widest text-[var(--navy-900)]">📍 FROM · ORIGIN</div>
      <iframe title="origin map" src={o.mapsEmbedUrl} loading="lazy" className="h-40 w-full border-0 [filter:grayscale(.2)_saturate(1.1)]" />
      <div className="p-4">
        <p className="font-heading font-bold">{o.label}</p>
        <p className="mt-1 text-xs text-white/60">{o.city}<br/>
          {Math.abs(o.coords.lat).toFixed(4)}° {o.coords.lat >= 0 ? 'N' : 'S'}, {Math.abs(o.coords.lng).toFixed(4)}° {o.coords.lng >= 0 ? 'E' : 'W'}</p>
        <div className="mt-3"><Button variant="whatsapp" wa={c.contact.whatsapp}>Chat on WhatsApp</Button></div>
      </div>
    </div>
  )
}
