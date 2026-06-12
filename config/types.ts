export type TransportMode = 'sea' | 'air' | 'land'
export interface LatLng { lat: number; lng: number }

export interface RouteConfig {
  mode: TransportMode
  to: { label: string; lat: number; lng: number }
  waypoints?: LatLng[] // REQUIRED for 'land' routes. Every point must be on land AND no straight segment between consecutive waypoints may cross water — add intermediate waypoints to keep every leg overland (vehicles interpolate linearly between waypoints).
}

export interface SiteConfig {
  company: { name: string; tagline: string; logo: string; heroPoster: string }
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
  origin: { label: string; city: string; coords: LatLng; mapsEmbedUrl: string }
  routes: RouteConfig[]
  trustStrip: { stats?: string[]; logos?: string[] }
  services: { icon: string; title: string; blurb: string }[]
  valueProps: { icon: string; title: string; text: string }[]
  howItWorks: { step: number; title: string; text: string; icon: string }[]
  stats: { value: number; suffix?: string; label: string }[]
  finalCta: { heading: string; primary: { label: string; href: string }; whatsapp: string }
  contact: { address: string; phone: string; whatsapp: string; email: string; mapsEmbedUrl: string }
  quoteForm: { fields: QuoteField[]; submitTo: string }
  footer: {
    columns: { heading: string; links: { label: string; href: string }[] }[]
    social: { platform: string; href: string }[]
    certifications?: string[]
  }
}
export type QuoteField =
  | 'origin' | 'destination' | 'cargoType' | 'weight'
  | 'name' | 'email' | 'phone' | 'message'
