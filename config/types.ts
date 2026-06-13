export type TransportMode = 'sea' | 'air' | 'land'
export interface LatLng { lat: number; lng: number }

export interface RouteConfig {
  mode: TransportMode
  to: { label: string; lat: number; lng: number }
  waypoints?: LatLng[] // REQUIRED for 'land' routes. Every point must be on land AND no straight segment between consecutive waypoints may cross water — add intermediate waypoints to keep every leg overland (vehicles interpolate linearly between waypoints).
}

export type JourneyStepId = 'pickup' | 'customs' | 'freight' | 'tracking' | 'delivered'
export interface JourneyStep {
  id: JourneyStepId
  eyebrow: string // "Step 1"
  title: string
  body: string
}
export interface JourneyConfig {
  title: string
  steps: JourneyStep[] // render order = journey order; marker/route derive from this
  cta: { label: string; href: string }
}

export type ServiceId = 'freight' | 'customs' | 'doorToDoor'
export interface ServiceItem { id: ServiceId; title: string; body: string; image?: string }

export type TrustIconId = 'worldwide' | 'customs' | 'doorToDoor' | 'support'
export interface TrustItem { id: TrustIconId; label: string }

export interface ContactConfig {
  phone: string // display form, e.g. '+961 76 558 811'
  whatsapp: string // digits only for wa.me, e.g. '96176558811'
  mapQuery: string // place query for the keyless Google Maps embed
  mapLabel: string // accessible title for the map iframe
  mapUrl: string // "Open in Maps" deep link (exact place)
  identityLine: string // one-line company descriptor under the name
}

export interface QuoteConfig {
  title: string
  intro: string
  sendLabel: string // label on the "send to WhatsApp" action
}

export interface SiteConfig {
  company: { name: string; tagline: string; heroPoster: string }
  theme: {
    navy900: string; navy800: string; navy700: string
    sky500: string; sky300: string; cream50: string
    ink900: string; gold400: string
    ctaFrom: string; ctaTo: string
    fontHeading: string; fontBody: string
  }
  hero: {
    headline: string; headlineEmphasis: string; subhead: string
    primaryCta: { label: string; href: string }
    secondaryCta: { label: string; href: string }
    showVehicles: TransportMode[]
  }
  origin: { label: string; city: string; coords: LatLng }
  routes: RouteConfig[]
  journey: JourneyConfig
  services: ServiceItem[]
  trust: TrustItem[]
  contact: ContactConfig
  quote: QuoteConfig
}
