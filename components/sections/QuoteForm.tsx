'use client'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { activeConfig as c } from '@/config/active'
import { Button } from '@/components/ui/Button'

const LABELS: Record<string, string> = {
  origin: 'Origin',
  destination: 'Destination',
  cargoType: 'Cargo type',
  weight: 'Weight (kg)',
  name: 'Your name',
  email: 'Email',
  phone: 'Phone',
  message: 'Message',
}

export function QuoteForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<Record<string, string>>()
  const [sent, setSent] = useState(false)
  // Determine which field (if any) has the first error — only one visible "Required" span at a time
  const firstErrorField = c.quoteForm.fields.find(f => errors[f])
  return (
    <section id="quote" className="bg-[var(--navy-900)] py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-2">
        <div>
          <h2 className="font-heading text-3xl font-extrabold md:text-4xl">Get a quote</h2>
          {sent ? (
            <p className="mt-6 rounded-xl bg-[var(--sky-500)]/15 p-6 text-[var(--sky-300)]">
              Thanks — we'll be in touch shortly.
            </p>
          ) : (
            <form
              className="mt-6 grid gap-4 sm:grid-cols-2"
              onSubmit={handleSubmit(() => setSent(true))}
            >
              {c.quoteForm.fields.map(f => (
                <label key={f} className={`text-sm ${f === 'message' ? 'sm:col-span-2' : ''}`}>
                  <span className="mb-1 block text-white/70">{LABELS[f]}</span>
                  {f === 'message' ? (
                    <textarea
                      rows={4}
                      aria-label={LABELS[f]}
                      {...register(f, { required: true })}
                      className="w-full rounded-lg border border-white/15 bg-white/5 p-3"
                    />
                  ) : (
                    <input
                      aria-label={LABELS[f]}
                      {...register(f, { required: true })}
                      className="w-full rounded-lg border border-white/15 bg-white/5 p-3"
                    />
                  )}
                  {errors[f] && f === firstErrorField && (
                    <span className="text-xs text-red-400">Required</span>
                  )}
                </label>
              ))}
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition text-white bg-[linear-gradient(135deg,var(--cta-from),var(--cta-to))] hover:brightness-110"
                >
                  Request quote
                </button>
              </div>
            </form>
          )}
        </div>
        <div className="rounded-2xl border border-white/10 bg-[var(--navy-800)] p-6">
          <p className="font-heading text-lg font-bold">{c.company.name}</p>
          <p className="mt-1 text-sm text-white/70">{c.contact.address}</p>
          <p className="mt-1 text-sm text-white/70">{c.contact.phone} · {c.contact.email}</p>
          <div className="mt-3">
            <Button variant="whatsapp" wa={c.contact.whatsapp}>WhatsApp us</Button>
          </div>
          <iframe
            title="map"
            src={c.contact.mapsEmbedUrl}
            loading="lazy"
            className="mt-4 h-56 w-full rounded-xl border-0"
          />
        </div>
      </div>
    </section>
  )
}
