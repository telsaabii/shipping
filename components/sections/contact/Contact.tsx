import { activeConfig as c } from '@/config/active'
import { QuoteBackdrop } from './QuoteBackdrop'
import { TrustCard } from './TrustCard'
import { LocationCard } from './LocationCard'
import { QuoteForm } from './QuoteForm'

// The conversion section, styled as a premium logistics "quote command center":
// a layered navy backdrop, a dark glass trust card, the multi-step quote form, and a
// low-weight location strip. Mobile order: heading → form → trust card → location.
export function Contact() {
  const { quote } = c
  return (
    <section id="quote" aria-labelledby="quote-title" className="relative isolate overflow-hidden bg-[var(--navy-900)] py-20 text-white md:py-28">
      <QuoteBackdrop />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[var(--sky-300)]">Get a quote</p>
          <h2 id="quote-title" className="mt-2 font-heading text-3xl font-extrabold leading-tight md:text-4xl">{quote.title}</h2>
          <p className="mt-3 text-white/70">{quote.intro}</p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
          {/* Trust card — second on mobile, first on desktop */}
          <div className="order-2 lg:order-1">
            <TrustCard />
          </div>
          {/* Form — first on mobile (the conversion point), second on desktop */}
          <div className="order-1 lg:order-2">
            <QuoteForm />
          </div>
        </div>

        {/* Low-weight location strip, full width below */}
        <div className="mt-8">
          <LocationCard />
        </div>
      </div>
    </section>
  )
}
