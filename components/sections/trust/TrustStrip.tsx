import { Globe, FileCheck, PackageCheck, MessageCircle } from 'lucide-react'
import type { TrustIconId, TrustItem } from '@/config/types'
import { activeConfig as c } from '@/config/active'

const TRUST_ICON: Record<TrustIconId, typeof Globe> = {
  worldwide: Globe,
  customs: FileCheck,
  doorToDoor: PackageCheck,
  support: MessageCircle,
}

function Track({ items, hidden }: { items: TrustItem[]; hidden?: boolean }) {
  return (
    <ul className="flex shrink-0" aria-hidden={hidden}>
      {items.map((t) => {
        const Icon = TRUST_ICON[t.id]
        return (
          <li key={t.id} className="flex shrink-0 items-center gap-3 px-8">
            <Icon size={22} className="shrink-0 text-[var(--sky-500)]" aria-hidden />
            <span className="whitespace-nowrap text-sm font-semibold">{t.label}</span>
          </li>
        )
      })}
    </ul>
  )
}

// Thin reassurance band between Services and the quote section. The items glide in a
// seamless marquee (two identical tracks translating -50%), but ONLY when motion is
// allowed — under prefers-reduced-motion it's a static strip. A light band also breaks
// the two adjacent dark sections visually.
export function TrustStrip() {
  const { trust } = c
  return (
    <section
      aria-label="What you can count on"
      className="overflow-hidden border-y border-black/5 bg-[var(--cream-50)] py-6 text-[var(--ink-900)] [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
    >
      <div className="flex w-max motion-safe:animate-marquee hover:[animation-play-state:paused]">
        <Track items={trust} />
        <Track items={trust} hidden />
      </div>
    </section>
  )
}
