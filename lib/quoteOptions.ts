// Generic, domain-standard form enums. These are structural (not tenant branding),
// so they live in code rather than SiteConfig.

export const SHIPMENT_TYPES = ['Import', 'Export', 'Local delivery'] as const
export const SERVICE_MODES = ['Sea', 'Air', 'Land', 'Not sure'] as const
export const CARGO_TYPES = [
  'Boxes', 'Documents', 'Machinery', 'Clothes', 'Food items', 'Commercial goods', 'Other',
] as const
export const YES_NO = ['Yes', 'No'] as const
export const CUSTOMS_OPTS = ['Yes', 'No', 'Not sure'] as const
