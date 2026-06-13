import { describe, it, expect } from 'vitest'
import { buildQuoteMessage, buildWhatsappUrl, type QuoteFormValues } from './whatsappMessage'

const minimal: QuoteFormValues = { fullName: 'Tony Saab', whatsapp: '+961 70 123 456' }

const full: QuoteFormValues = {
  fullName: 'Tony Saab', whatsapp: '+961 70 123 456', company: 'Acme Co', email: 'tony@acme.com',
  shipmentType: 'Export', service: 'Sea', pickupLocation: 'Beirut, Lebanon', destination: 'Rotterdam, NL',
  cargoType: 'Machinery', packages: '12', weight: '4500 kg', pickupNeeded: 'Yes', doorToDoor: 'Yes',
  date: '2026-07-01', customs: 'Yes', hazardous: 'No', notes: 'Handle with care',
}

describe('buildQuoteMessage', () => {
  it('always greets with the company name and includes required contact fields', () => {
    const msg = buildQuoteMessage(minimal, 'Prime Shipping')
    expect(msg).toContain('Hello Prime Shipping!')
    expect(msg).toContain('Name: Tony Saab')
    expect(msg).toContain('WhatsApp: +961 70 123 456')
  })

  it('omits empty fields and skips a section when it has no filled lines', () => {
    const msg = buildQuoteMessage(minimal, 'Prime Shipping')
    expect(msg).not.toContain('Company:')
    expect(msg).not.toContain('Email:')
    expect(msg).not.toContain('🚚 Shipment') // no shipment fields filled → header omitted
    expect(msg).not.toContain('📦 Cargo')
  })

  it('includes every section and field when fully filled', () => {
    const msg = buildQuoteMessage(full, 'Prime Shipping')
    expect(msg).toContain('👤 Contact')
    expect(msg).toContain('🚚 Shipment')
    expect(msg).toContain('📦 Cargo')
    expect(msg).toContain('Type: Export')
    expect(msg).toContain('From: Beirut, Lebanon')
    expect(msg).toContain('To: Rotterdam, NL')
    expect(msg).toContain('Packages: 12')
    expect(msg).toContain('Customs clearing: Yes')
    expect(msg).toContain('Notes: Handle with care')
  })

  it('trims whitespace-only values as empty', () => {
    const msg = buildQuoteMessage({ ...minimal, company: '   ' }, 'Prime Shipping')
    expect(msg).not.toContain('Company:')
  })
})

describe('buildWhatsappUrl', () => {
  it('builds a wa.me URL with the digits and URL-encoded message', () => {
    const url = buildWhatsappUrl('96176558811', 'Hello Prime Shipping!\nName: Tony')
    expect(url).toBe('https://wa.me/96176558811?text=Hello%20Prime%20Shipping!%0AName%3A%20Tony')
  })

  it('round-trips: the encoded text decodes back to the original message', () => {
    const msg = buildQuoteMessage(full, 'Prime Shipping')
    const url = buildWhatsappUrl('96176558811', msg)
    const text = decodeURIComponent(url.split('?text=')[1])
    expect(text).toBe(msg)
  })
})
