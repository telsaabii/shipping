import type { SiteConfig } from '@/config/types'

export const primeShipping: SiteConfig = {
  company: {
    name: 'Prime Shipping',
    tagline: 'Think local, ship global.',
    logo: '/clients/prime-shipping/logo.jpg',
    heroPoster: '/clients/prime-shipping/hero-poster.webp',
  },
  theme: {
    navy900: '#0a1d34', navy800: '#0e2440', navy700: '#16335a',
    sky500: '#5a9fd4', sky300: '#8fc1e8', cream50: '#f4f3ef',
    ink900: '#0c1722', gold400: '#e8b54a',
    ctaFrom: '#5a9fd4', ctaTo: '#2f6fa8',
    fontHeading: 'var(--font-heading)', fontBody: 'var(--font-body)',
  },
  hero: {
    headline: 'Move anything, anywhere —',
    headlineEmphasis: 'by sea, air & land.',
    subhead: 'Worldwide import & export, customs clearing, and true door-to-door delivery. One partner, every leg of the journey.',
    primaryCta: { label: 'Get a Quote', href: '#quote' },
    secondaryCta: { label: 'Our Services', href: '#services' },
    showVehicles: ['sea', 'air', 'land'],
  },
  origin: {
    label: 'Prime Shipping HQ', city: 'Beirut, Lebanon',
    coords: { lat: 33.8918743, lng: 35.506568 },
    mapsEmbedUrl: 'https://maps.google.com/maps?q=33.8918743,35.506568&z=14&output=embed',
  },
  // ⚠️ example lanes — replace with Prime's real routes
  routes: [
    { mode: 'sea', to: { label: 'Rotterdam', lat: 51.95, lng: 4.14 } },
    { mode: 'sea', to: { label: 'Shanghai', lat: 31.23, lng: 121.47 } },
    { mode: 'sea', to: { label: 'Jebel Ali', lat: 25.01, lng: 55.06 } },
    { mode: 'sea', to: { label: 'Singapore', lat: 1.29, lng: 103.85 } },
    { mode: 'air', to: { label: 'New York', lat: 40.64, lng: -73.78 } },
    // land: Beirut -> Damascus overland, waypoints kept on land
    { mode: 'land', to: { label: 'Damascus', lat: 33.51, lng: 36.29 },
      waypoints: [{ lat: 33.82, lng: 35.62 }, { lat: 33.66, lng: 35.93 }, { lat: 33.55, lng: 36.1 }] },
  ],
  trustStrip: { stats: ['120+ countries', '24/7 support', '20+ years', 'IATA / FIATA member'] }, // ⚠️ confirm
  services: [
    { icon: 'Ship', title: 'Sea Freight', blurb: 'FCL & LCL container shipping across every major trade lane, at the best rates.' },
    { icon: 'Plane', title: 'Air Freight', blurb: 'Fast, reliable air cargo when time matters — express and consolidated.' },
    { icon: 'Truck', title: 'Land Freight', blurb: 'Trucking and overland transport for regional and last-mile delivery.' },
    { icon: 'FileCheck', title: 'Customs Clearing', blurb: 'In-house Lebanese customs expertise that clears your cargo without the headaches.' },
    { icon: 'PackageCheck', title: 'Door-to-Door', blurb: 'One partner from origin pickup to final delivery. You never coordinate a hand-off.' },
  ],
  valueProps: [
    { icon: 'Stamp', title: 'In-house customs expertise', text: 'Lebanese customs handled by our own specialists.' },
    { icon: 'DoorOpen', title: 'True door-to-door', text: 'Pickup to delivery, fully managed.' },
    { icon: 'UserCheck', title: 'A dedicated agent', text: 'One point of contact per shipment.' },
    { icon: 'Radar', title: 'Real-time updates', text: 'Know where your cargo is, always.' },
    { icon: 'MessageCircle', title: 'WhatsApp support', text: 'Reach us the way you actually work.' },
    { icon: 'ShieldCheck', title: 'Fully insured', text: 'Cargo covered end to end.' },
  ],
  howItWorks: [
    { step: 1, title: 'Request a quote', text: 'Tell us what, from where, to where.', icon: 'FileText' },
    { step: 2, title: 'We pick up', text: 'We collect from your origin.', icon: 'Truck' },
    { step: 3, title: 'Customs & transit', text: 'We clear and move it.', icon: 'Globe2' },
    { step: 4, title: 'Delivered to your door', text: 'Straight to the final address.', icon: 'PackageCheck' },
  ],
  stats: [ // ⚠️ placeholders
    { value: 50000, suffix: '+', label: 'Shipments delivered' },
    { value: 120, label: 'Countries served' },
    { value: 98, suffix: '%', label: 'On-time delivery' },
    { value: 250000, suffix: 't', label: 'Cargo moved / yr' },
  ],
  finalCta: {
    heading: 'Ready to ship worldwide?',
    primary: { label: 'Get a Quote', href: '#quote' },
    whatsapp: '9610000000', // ⚠️ real number
  },
  contact: {
    address: 'Beirut, Lebanon', // ⚠️ full address
    phone: '+961 0 000 000', whatsapp: '9610000000', email: 'info@primeshipping.example', // ⚠️
    mapsEmbedUrl: 'https://maps.google.com/maps?q=33.8918743,35.506568&z=14&output=embed',
  },
  quoteForm: {
    fields: ['origin', 'destination', 'cargoType', 'weight', 'name', 'email', 'phone', 'message'],
    submitTo: 'mailto:info@primeshipping.example', // ⚠️
  },
  footer: {
    columns: [
      { heading: 'Services', links: [
        { label: 'Sea Freight', href: '#services' }, { label: 'Air Freight', href: '#services' },
        { label: 'Land Freight', href: '#services' }, { label: 'Customs Clearing', href: '#services' } ] },
      { heading: 'Company', links: [
        { label: 'Coverage', href: '#coverage' }, { label: 'How it works', href: '#how' },
        { label: 'Contact', href: '#quote' } ] },
    ],
    social: [], certifications: ['IATA', 'FIATA'], // ⚠️ confirm
  },
}
