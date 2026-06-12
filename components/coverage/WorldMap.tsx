'use client'
import React from 'react'
import { ComposableMap, Geographies, Geography, Marker, Line } from 'react-simple-maps'
import type { GeographiesProps } from 'react-simple-maps'
import { activeConfig as c } from '@/config/active'
import { modeColor } from '@/lib/routes'

const GEO = '/world-110m.json'

// react-simple-maps@3 types are React-18 era: GeographiesProps.children is typed
// as returning `void`, but React 19 JSX requires children to return `ReactNode`.
// Cast at the component boundary to keep the rest of the file clean.
const SafeGeographies = Geographies as React.FC<
  Omit<GeographiesProps, 'children'> & {
    children: (data: { geographies: ReturnType<typeof Object.values> }) => React.ReactNode
  }
>

export function WorldMap() {
  const o = c.origin.coords
  return (
    <div className="relative rounded-2xl bg-[radial-gradient(ellipse_at_55%_45%,#123962,#0a1d34)] p-2">
      <span className="absolute right-3 top-3 z-10 rounded-full bg-[var(--sky-500)] px-2.5 py-1 text-[10px] font-extrabold text-[var(--navy-900)]">
        🌍 TO · WORLDWIDE
      </span>
      <ComposableMap
        projection="geoEqualEarth"
        projectionConfig={{ scale: 150 }}
        className="h-[340px] w-full"
      >
        <SafeGeographies geography={GEO}>
          {({ geographies }) =>
            geographies.map((g: { rsmKey: string }) => (
              <Geography
                key={g.rsmKey}
                geography={g}
                fill="rgba(110,224,160,.14)"
                stroke="rgba(110,224,160,.3)"
                strokeWidth={0.4}
              />
            ))
          }
        </SafeGeographies>
        {c.routes.map((r, i) => (
          <Line
            key={i}
            from={[o.lng, o.lat]}
            to={[r.to.lng, r.to.lat]}
            stroke={modeColor(r.mode)}
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeDasharray="5 7"
            className="[animation:flow_2.5s_linear_infinite]"
          />
        ))}
        {c.routes.map((r, i) => (
          <Marker key={`m${i}`} coordinates={[r.to.lng, r.to.lat]}>
            <circle r={3.5} fill="var(--gold-400)" />
            <text x={6} y={3} className="fill-white/80 text-[9px]">{r.to.label}</text>
          </Marker>
        ))}
        <Marker coordinates={[o.lng, o.lat]}>
          <circle r={4} fill="#fff" />
          <text textAnchor="middle" y={-8} className="fill-white text-[10px] font-bold">
            {c.origin.city.split(',')[0]}
          </text>
        </Marker>
      </ComposableMap>
    </div>
  )
}
