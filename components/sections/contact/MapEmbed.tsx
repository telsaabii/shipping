import { activeConfig as c } from '@/config/active'

// Keyless Google Maps embed: the `output=embed` endpoint renders an interactive map
// from a plain place query — no API key, no SDK. Multi-tenant via config.contact.mapQuery.
export function MapEmbed({ className = 'h-64' }: { className?: string }) {
  const { mapQuery, mapLabel } = c.contact
  const src = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`
  return (
    <div className="overflow-hidden rounded-xl border border-white/10">
      <iframe
        title={mapLabel}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={`block w-full ${className}`}
      />
    </div>
  )
}
