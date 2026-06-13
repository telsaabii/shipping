import type { SiteConfig } from '@/config/types'

export const primeShipping: SiteConfig = {
  company: {
    name: 'Prime Shipping',
    tagline: 'Think local, ship global.',
    heroPoster: '/clients/prime-shipping/hero-poster.webp?v=2',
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
  journey: {
    title: 'From pickup to final delivery — one connected journey.',
    steps: [
      { id: 'pickup', eyebrow: 'Step 1', title: 'Request & Pickup',
        body: 'Tell us what you’re shipping, from where, and to where. We collect your cargo and start the journey.' },
      { id: 'customs', eyebrow: 'Step 2', title: 'Documentation & Customs',
        body: 'We handle the paperwork — import/export documents and customs clearing — so nothing stalls at the border.' },
      { id: 'freight', eyebrow: 'Step 3', title: 'Sea, Air or Land Freight',
        body: 'Your shipment moves by the best route for its time, cost, and cargo type — across ocean, sky, or road.' },
      { id: 'tracking', eyebrow: 'Step 4', title: 'Tracking & Coordination',
        body: 'You stay informed at every leg, with clear status updates while your cargo is in motion.' },
      { id: 'delivered', eyebrow: 'Step 5', title: 'Delivered',
        body: 'Your cargo arrives at its final destination — door to door, handled end to end.' },
    ],
    cta: { label: 'Request a Quote', href: '#quote' },
  },
  // ⚠️ services copy drafted from Instagram bio — confirm with client before deploy
  services: [
    { id: 'freight', title: 'Worldwide Freight', image: '/worldwidefreight.png',
      body: 'Import & export by sea, air, and land — the right mode for your cargo, timeline, and budget.' },
    { id: 'customs', title: 'Customs Clearing', image: '/clearing.png',
      body: 'Import/export documentation and customs clearance handled end to end, so nothing stalls at the border.' },
    { id: 'doorToDoor', title: 'Door-to-Door Delivery', image: '/doortodoor.webp',
      body: 'Collection at origin through to final delivery — one partner accountable for every leg.' },
  ],
  // ⚠️ trust claims drafted from Instagram bio — confirm with client before deploy
  trust: [
    { id: 'worldwide', label: 'Worldwide sea, air & land' },
    { id: 'customs', label: 'Customs clearing handled' },
    { id: 'doorToDoor', label: 'True door-to-door' },
    { id: 'support', label: 'Fast WhatsApp replies' },
  ],
  // ⚠️ confirm number, map location & display details with client before deploy
  contact: {
    phone: '+961 76 558 811',
    whatsapp: '96176558811',
    mapQuery: 'Prime Shipping Lebanon',
    mapLabel: 'Prime Shipping location on Google Maps',
    mapUrl: 'https://maps.app.goo.gl/DSPXp4wgHUWhtJoJA',
    identityLine: 'Cargo & freight — worldwide import/export by sea, air & land.',
  },
  quote: {
    title: 'Request a shipping quote',
    intro: 'Tell us about your shipment and send it straight to our team on WhatsApp. We’ll reply with a quote.',
    sendLabel: 'Send on WhatsApp',
  },
}
