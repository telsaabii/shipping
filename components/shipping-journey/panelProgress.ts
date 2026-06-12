export const PANEL_COUNT = 4

// Four equal scroll quarters → panel index 0..3.
export function panelForProgress(p: number): number {
  const clamped = Math.min(1, Math.max(0, p))
  return Math.min(PANEL_COUNT - 1, Math.floor(clamped * PANEL_COUNT))
}
