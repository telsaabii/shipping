'use client'
import { useEffect, useRef, useState } from 'react'
// react-globe.gl ships CJS + browser globals — cast to `any` once here to avoid
// TS churn with its untyped default export under React 19 strict mode.
import GlobeGL from 'react-globe.gl'
import * as THREE from 'three'
import { activeConfig as c } from '@/config/active'
import { modeColor } from '@/lib/routes'
import { buildVehicleFrame } from './useVehicleAnimation'

function makeVehicleMesh(mode: 'sea' | 'air' | 'land') {
  // Low-poly stand-in: a small colored box. Replace with glTF models in Task 28.
  const geo = new THREE.BoxGeometry(2, 1, 3)
  const mat = new THREE.MeshLambertMaterial({ color: modeColor(mode) })
  return new THREE.Mesh(geo, mat)
}

// Filtered vehicles list may have more entries than showVehicles.length (e.g.
// 4 sea + 1 air + 1 land = 6 routes, 3 modes). Speed array is sized to the
// filtered vehicle count to guarantee speeds[i] is never undefined → NaN.
const filteredRoutes = c.routes.filter(r => c.hero.showVehicles.includes(r.mode))

export function Globe({ onReady }: { onReady: () => void }) {
  const ref = useRef<any>(null)
  // Size speeds to filteredRoutes.length (6), not showVehicles.length (3),
  // so every vehicle index maps to a valid speed — no NaN positions.
  const speeds = useRef(filteredRoutes.map(() => Math.random() * 0.0008 + 0.0006))
  const [vehicles, setVehicles] = useState(
    filteredRoutes.map((r, i) => ({
      route: r,
      t: Math.random(),
      ...buildVehicleFrame(c.origin.coords, r, 0),
    }))
  )

  useEffect(() => {
    const g = ref.current
    if (g) { g.controls().autoRotate = true; g.controls().autoRotateSpeed = 0.4 }
    let raf = 0, frames = 0
    const tick = () => {
      setVehicles(prev => prev.map((v, i) => {
        const t = (v.t + speeds.current[i]) % 1
        return { ...v, t, ...buildVehicleFrame(c.origin.coords, v.route, t) }
      }))
      if (++frames === 3) onReady() // poster cross-fades out after a few healthy frames
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [onReady])

  return (
    <GlobeGL
      ref={ref}
      // Texture is bundled in public/textures/ — no runtime CDN dependency (demo-safe).
      globeImageUrl="/textures/earth-dark.jpg"
      backgroundColor="rgba(0,0,0,0)"
      arcsData={c.routes}
      arcStartLat={() => c.origin.coords.lat}
      arcStartLng={() => c.origin.coords.lng}
      arcEndLat={(d: any) => d.to.lat}
      arcEndLng={(d: any) => d.to.lng}
      arcColor={(d: any) => modeColor(d.mode)}
      arcDashLength={0.4}
      arcDashGap={0.2}
      arcDashAnimateTime={2000}
      arcStroke={0.5}
      objectsData={vehicles}
      objectLat="lat"
      objectLng="lng"
      objectAltitude="altitude"
      objectThreeObject={(v: any) => makeVehicleMesh(v.route.mode)}
      pointsData={c.routes.map(r => r.to)}
      pointLat="lat"
      pointLng="lng"
      // WebGL can't resolve CSS vars — gold-400 literal from config keeps multi-tenant purity.
      // Future tenants: pass c.theme.gold400 here instead of a hardcoded string.
      pointColor={() => c.theme.gold400}
      pointAltitude={0.01}
      pointRadius={0.3}
    />
  )
}
