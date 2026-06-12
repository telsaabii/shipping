// Shared 3D-capability gate. Mirrors the rule used by the hero globe:
// WebGL present, viewport >= 768px, and prefers-reduced-motion off.
export function canUse3D(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.innerWidth < 768) return false
  try {
    return !!document.createElement('canvas').getContext('webgl')
  } catch {
    return false
  }
}
