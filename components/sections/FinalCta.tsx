import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'

export function FinalCta() {
  return (
    <section className="bg-[linear-gradient(135deg,var(--cta-from),var(--cta-to))] py-20 text-center">
      <h2 className="font-heading text-3xl font-extrabold text-white md:text-4xl">{c.finalCta.heading}</h2>
      <div className="mt-8 flex justify-center gap-4">
        <Button href={c.finalCta.primary.href} variant="secondary">{c.finalCta.primary.label}</Button>
        <Button variant="whatsapp" wa={c.finalCta.whatsapp}>Chat on WhatsApp</Button>
      </div>
    </section>
  )
}
