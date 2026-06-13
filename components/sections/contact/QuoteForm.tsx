'use client'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { MessageCircle, PackageCheck } from 'lucide-react'
import { activeConfig as c } from '@/config/active'
import { buildQuoteMessage, buildWhatsappUrl, type QuoteFormValues } from '@/lib/whatsappMessage'
import { SHIPMENT_TYPES, SERVICE_MODES, CARGO_TYPES, YES_NO, CUSTOMS_OPTS } from '@/lib/quoteOptions'

const STEP_TITLES = ['Contact', 'Route', 'Cargo', 'Review & send'] as const
// Only step 0 has fields that gate progress (name + WhatsApp). Later steps validate clean.
const STEP_FIELDS: (keyof QuoteFormValues)[][] = [['fullName', 'whatsapp'], [], [], []]

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[var(--ink-900)] outline-none transition placeholder:text-slate-400 focus:border-[var(--sky-500)] focus:bg-white focus:ring-4 focus:ring-[var(--sky-500)]/15'
const labelCls = 'block text-sm font-medium text-slate-700'

export function QuoteForm() {
  const { quote, company, contact } = c
  const [step, setStep] = useState(0)
  const headingRef = useRef<HTMLLegendElement>(null)

  const { register, trigger, watch, getValues, formState: { errors } } =
    useForm<QuoteFormValues>({ mode: 'onTouched', defaultValues: { fullName: '', whatsapp: '' } })

  // Move focus to the step heading on advance — keyboard/SR users follow the change.
  useEffect(() => { headingRef.current?.focus() }, [step])

  const next = async () => {
    const ok = await trigger(STEP_FIELDS[step])
    if (ok) setStep((s) => Math.min(s + 1, STEP_TITLES.length - 1))
  }
  const back = () => setStep((s) => Math.max(s - 1, 0))

  const values = watch()
  const waUrl = buildWhatsappUrl(contact.whatsapp, buildQuoteMessage(getValues(), company.name))

  return (
    <div className="rounded-2xl bg-white p-6 text-[var(--ink-900)] shadow-2xl ring-1 ring-black/5 md:p-8">
      {/* Card header */}
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--navy-900)] text-white">
            <PackageCheck size={18} aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="font-heading text-sm font-bold">Quote request</p>
            <p className="text-xs text-slate-500">Sent to your team on WhatsApp</p>
          </div>
        </div>
        <span className="shrink-0 text-xs font-semibold text-slate-400">Step {step + 1}/{STEP_TITLES.length}</span>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2" aria-hidden>
        {STEP_TITLES.map((t, i) => (
          <span key={t} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? 'bg-[var(--sky-500)]' : 'bg-slate-200'}`} />
        ))}
      </div>
      <p className="mt-2.5 text-sm font-semibold text-[var(--cta-to)]" aria-live="polite">Step {step + 1} of {STEP_TITLES.length}</p>

      <form onSubmit={(e) => e.preventDefault()} noValidate>
        <fieldset>
          <legend ref={headingRef} tabIndex={-1} className="font-heading text-xl font-bold outline-none">
            {STEP_TITLES[step]}
          </legend>

          <div className="mt-5 space-y-4">
            {step === 0 && (
              <>
                <div>
                  <label htmlFor="fullName" className={labelCls}>Full name <span className="text-red-500">*</span></label>
                  <input id="fullName" className={inputCls} aria-invalid={!!errors.fullName}
                    {...register('fullName', { required: 'Full name is required' })} />
                  {errors.fullName && <p role="alert" className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>}
                </div>
                <div>
                  <label htmlFor="whatsapp" className={labelCls}>WhatsApp / phone number <span className="text-red-500">*</span></label>
                  <input id="whatsapp" type="tel" inputMode="tel" className={inputCls} aria-invalid={!!errors.whatsapp}
                    {...register('whatsapp', {
                      required: 'A number is required so we can reply',
                      pattern: { value: /^[+\d][\d\s()-]{5,}$/, message: 'Enter a valid phone number' },
                    })} />
                  {errors.whatsapp && <p role="alert" className="mt-1 text-sm text-red-600">{errors.whatsapp.message}</p>}
                </div>
                <div>
                  <label htmlFor="company" className={labelCls}>Company <span className="text-slate-400">(optional)</span></label>
                  <input id="company" className={inputCls} {...register('company')} />
                </div>
                <div>
                  <label htmlFor="email" className={labelCls}>Email <span className="text-slate-400">(optional)</span></label>
                  <input id="email" type="email" className={inputCls} {...register('email')} />
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div>
                  <label htmlFor="shipmentType" className={labelCls}>Shipment type</label>
                  <select id="shipmentType" className={inputCls} defaultValue="" {...register('shipmentType')}>
                    <option value="" disabled>Select…</option>
                    {SHIPMENT_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="service" className={labelCls}>Service needed</label>
                  <select id="service" className={inputCls} defaultValue="" {...register('service')}>
                    <option value="" disabled>Select…</option>
                    {SERVICE_MODES.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pickupLocation" className={labelCls}>Pickup country / city</label>
                  <input id="pickupLocation" className={inputCls} placeholder="e.g. Beirut, Lebanon" {...register('pickupLocation')} />
                </div>
                <div>
                  <label htmlFor="destination" className={labelCls}>Destination country / city</label>
                  <input id="destination" className={inputCls} placeholder="e.g. Rotterdam, Netherlands" {...register('destination')} />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div>
                  <label htmlFor="cargoType" className={labelCls}>Cargo type</label>
                  <select id="cargoType" className={inputCls} defaultValue="" {...register('cargoType')}>
                    <option value="" disabled>Select…</option>
                    {CARGO_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="packages" className={labelCls}>Packages</label>
                    <input id="packages" type="number" min={0} inputMode="numeric" className={inputCls} {...register('packages')} />
                  </div>
                  <div>
                    <label htmlFor="weight" className={labelCls}>Total weight</label>
                    <input id="weight" className={inputCls} placeholder="e.g. 4500 kg" {...register('weight')} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <RadioRow legend="Pickup needed?" name="pickupNeeded" options={YES_NO} register={register} />
                  <RadioRow legend="Door-to-door?" name="doorToDoor" options={YES_NO} register={register} />
                </div>
                <div>
                  <label htmlFor="date" className={labelCls}>Preferred shipping date</label>
                  <input id="date" type="date" className={inputCls} {...register('date')} />
                </div>
                <div>
                  <label htmlFor="notes" className={labelCls}>Notes <span className="text-slate-400">(optional)</span></label>
                  <textarea id="notes" rows={3} className={inputCls} {...register('notes')} />
                </div>
                <details className="rounded-lg border border-slate-200 p-3">
                  <summary className="cursor-pointer text-sm font-medium text-slate-700">Advanced (optional)</summary>
                  <div className="mt-3 grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="customs" className={labelCls}>Customs clearing</label>
                      <select id="customs" className={inputCls} defaultValue="" {...register('customs')}>
                        <option value="" disabled>Select…</option>
                        {CUSTOMS_OPTS.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                    <RadioRow legend="Hazardous / restricted?" name="hazardous" options={YES_NO} register={register} />
                  </div>
                </details>
              </>
            )}

            {step === 3 && (
              <div>
                <p className="text-sm text-slate-600">Review your request, then send it to our team on WhatsApp. We’ll reply with a quote.</p>
                <dl className="mt-4 space-y-1.5 rounded-lg bg-slate-50 p-4 text-sm">
                  <Row label="Name" value={values.fullName} />
                  <Row label="WhatsApp" value={values.whatsapp} />
                  <Row label="Shipment" value={[values.shipmentType, values.service].filter(Boolean).join(' · ')} />
                  <Row label="Route" value={[values.pickupLocation, values.destination].filter(Boolean).join(' → ')} />
                  <Row label="Cargo" value={[values.cargoType, values.packages && `${values.packages} pkg`, values.weight].filter(Boolean).join(' · ')} />
                </dl>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 font-semibold text-white transition hover:brightness-110"
                >
                  <MessageCircle size={18} aria-hidden /> {quote.sendLabel}
                </a>
                <p className="mt-2 text-center text-xs text-slate-500">Opens WhatsApp with your details pre-filled. No message is sent until you press send.</p>
              </div>
            )}
          </div>
        </fieldset>

        {/* Nav */}
        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={back} disabled={step === 0}
            className="min-h-11 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:invisible">
            ← Back
          </button>
          {step < STEP_TITLES.length - 1 && (
            <button type="button" onClick={next}
              className="min-h-11 rounded-xl bg-[linear-gradient(135deg,var(--cta-from),var(--cta-to))] px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-110">
              Next →
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) return null
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 font-medium text-slate-500">{label}:</dt>
      <dd className="text-slate-800">{value}</dd>
    </div>
  )
}

function RadioRow({ legend, name, options, register }: {
  legend: string
  name: 'pickupNeeded' | 'doorToDoor' | 'hazardous'
  options: readonly string[]
  register: ReturnType<typeof useForm<QuoteFormValues>>['register']
}) {
  return (
    <fieldset>
      <legend className={labelCls}>{legend}</legend>
      <div className="mt-1.5 flex gap-4">
        {options.map((o) => (
          <label key={o} className="flex items-center gap-1.5 text-sm text-slate-700">
            <input type="radio" value={o} className="accent-[var(--sky-500)]" {...register(name)} /> {o}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
