// Pure, DOM-free builder: quote form values → a clean WhatsApp message → wa.me URL.
// No backend in v1 — submitting the form just opens this link. Keeping the assembly
// here (not in the component) makes the omit-empties / encoding logic unit-testable.

export interface QuoteFormValues {
  fullName: string
  whatsapp: string
  company?: string
  email?: string
  shipmentType?: string
  service?: string
  pickupLocation?: string
  destination?: string
  cargoType?: string
  packages?: string
  weight?: string
  pickupNeeded?: string
  doorToDoor?: string
  date?: string
  customs?: string
  hazardous?: string
  notes?: string
}

const line = (label: string, val?: string): string | null =>
  val && val.trim() ? `${label}: ${val.trim()}` : null

function section(title: string, lines: (string | null)[]): string | null {
  const present = lines.filter((l): l is string => Boolean(l))
  return present.length ? `${title}\n${present.join('\n')}` : null
}

export function buildQuoteMessage(v: QuoteFormValues, companyName: string): string {
  const blocks: (string | null)[] = [
    `Hello ${companyName}! I'd like a shipping quote.`,
    section('👤 Contact', [
      line('Name', v.fullName),
      line('WhatsApp', v.whatsapp),
      line('Company', v.company),
      line('Email', v.email),
    ]),
    section('🚚 Shipment', [
      line('Type', v.shipmentType),
      line('Service', v.service),
      line('From', v.pickupLocation),
      line('To', v.destination),
    ]),
    section('📦 Cargo', [
      line('Type', v.cargoType),
      line('Packages', v.packages),
      line('Weight', v.weight),
      line('Pickup needed', v.pickupNeeded),
      line('Door-to-door', v.doorToDoor),
      line('Preferred date', v.date),
      line('Customs clearing', v.customs),
      line('Hazardous/restricted', v.hazardous),
      line('Notes', v.notes),
    ]),
  ]
  return blocks.filter((b): b is string => Boolean(b)).join('\n\n')
}

export function buildWhatsappUrl(whatsappDigits: string, message: string): string {
  return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`
}
