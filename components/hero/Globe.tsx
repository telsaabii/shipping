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

export function Globe({ onReady, paused = false }: { onReady: () => void; paused?: boolean }) {
  const ref = useRef<any>(null)
  // Size speeds to filteredRoutes.length (6), not showVehicles.length (3),
  // so every vehicle index maps to a valid speed — no NaN positions.
  const speeds = useRef(filteredRoutes.map(() => Math.random() * 0.0008 + 0.0006))
  const readyFired = useRef(false)
  // Datum objects are intentionally mutable: tick mutates them in place so
  // three-globe sees stable references and reuses cached meshes each frame
  // rather than rebuilding all 6 BoxGeometries + Materials on every rAF.
  const [vehicles, setVehicles] = useState(
    filteredRoutes.map((r, i) => ({
      route: r,
      t: Math.random(),
      ...buildVehicleFrame(c.origin.coords, r, 0),
    }))
  )

  // Mount effect: configure autoRotate and cap pixel ratio for mobile GPUs (spec §4.4).
  useEffect(() => {
    const g = ref.current
    if (g) {
      g.controls().autoRotate = true
      g.controls().autoRotateSpeed = 0.4
      // spec §4.4: cap pixel ratio to 1.5 to limit GPU load on high-DPR mobile displays.
      g.renderer?.()?.setPixelRatio?.(Math.min(window.devicePixelRatio || 1, 1.5))
      // Start looking at the tenant's origin so the route fan-out is the first thing visitors see.
      // -10/+10 nudge frames origin off-center so more arcs are visible; altitude 2.2 shows the full sphere.
      g.pointOfView({ lat: c.origin.coords.lat - 10, lng: c.origin.coords.lng + 10, altitude: 2.2 }, 0)
    }
  }, [])

  // Animation loop: restarts when paused changes. When paused, globe.gl's internal
  // render loop (arcs/autorotate) is suspended to save battery (spec §4.4).
  useEffect(() => {
    const g = ref.current
    if (paused) {
      g?.pauseAnimation?.()
      return
    }
    g?.resumeAnimation?.()
    let raf = 0
    let frames = 0
    const tick = () => {
      setVehicles(prev => {
        prev.forEach((v, i) => {
          v.t = (v.t + speeds.current[i]) % 1
          Object.assign(v, buildVehicleFrame(c.origin.coords, v.route, v.t))
        })
        return [...prev] // new array ref for React; stable datum refs so three-globe reuses meshes
      })
      frames++
      if (!readyFired.current && frames >= 3 && ref.current?.renderer?.()?.getContext?.()) {
        readyFired.current = true
        onReady() // poster cross-fades out only after a verified-healthy frame
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, onReady])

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
