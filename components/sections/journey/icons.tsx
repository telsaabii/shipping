import type { ComponentType } from 'react'
import {
  Package, FileCheck, Ship, Plane, Truck, Navigation, PackageCheck, CheckCircle2, MapPin,
} from 'lucide-react'
import type { JourneyStepId, TransportMode } from '@/config/types'

// lucide glyphs render inline <svg> with stroke="currentColor" — themeable, crisp, consistent.
export type Glyph = ComponentType<{ size?: number; width?: number; height?: number; strokeWidth?: number; className?: string; 'aria-hidden'?: boolean }>

/** Icon shown on each step's card / static-timeline node. */
export const STEP_ICON: Record<JourneyStepId, Glyph> = {
  pickup: Package,
  customs: FileCheck,
  freight: Ship,
  tracking: Navigation,
  delivered: PackageCheck,
}

/** Glyph that rides the travelling marker — swaps as the cargo changes hands. */
export const MARKER_ICON: Record<JourneyStepId, Glyph> = {
  pickup: Truck,
  customs: FileCheck,
  freight: Ship,
  tracking: MapPin,
  delivered: CheckCircle2,
}

/** Freight modes, for the Step 3 visual that reflects the tenant's configured modes. */
export const MODE_ICON: Record<TransportMode, Glyph> = {
  sea: Ship,
  air: Plane,
  land: Truck,
}
export const MODE_LABEL: Record<TransportMode, string> = { sea: 'Sea', air: 'Air', land: 'Land' }

// Hand-authored route curve. A calm, near-horizontal lane with a gentle mid rise
// (the freight leg) — evocative, never cartoonish. The marker rides this exact path
// via getPointAtLength(); station nodes are placed at equal arc-length fractions.
export const ROUTE_VIEWBOX = '0 0 1000 200'
export const ROUTE_PATH_D =
  'M 40 142 C 200 142, 250 116, 380 112 S 600 86, 700 104 S 880 138, 960 124'
