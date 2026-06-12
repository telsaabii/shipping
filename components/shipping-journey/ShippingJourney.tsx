'use client'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { canUse3D } from '@/lib/canUse3D'
import { Services } from '@/components/sections/Services'
import { WhyUs } from '@/components/sections/WhyUs'
import { HowItWorks } from '@/components/sections/HowItWorks'
import { JourneyPanels } from './JourneyPanels'
import { useJourneyScroll } from './useJourneyScroll'

// Heavy R3F subtree: client-only, lazily loaded so the GLB + three are not in
// the initial bundle and there is never a second WebGL context during SSR.
const JourneyScene = dynamic(() => import('./JourneyScene'), { ssr: false })

// The pinned 3D experience. Split into its own component so useJourneyScroll's
// useGSAP setup runs only AFTER this subtree (and its containerRef section) is
// mounted — on the 3D path. If the hook lived in the parent it would fire once
// during the fallback render when containerRef is still null, and never re-run.
function JourneyExperience() {
  const { containerRef, progressRef } = useJourneyScroll()
  return (
    <section ref={containerRef} className="relative h-screen overflow-hidden bg-[#0a1d34]">
      <JourneyScene progressRef={progressRef} />
      <JourneyPanels />
    </section>
  )
}

export function ShippingJourney() {
  const [use3D, setUse3D] = useState(false)
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
    setUse3D(canUse3D())
  }, [])

  // Before mount (SSR/hydration) and on the no-3D path, render the real sections.
  if (!mounted || !use3D) {
    return (
      <>
        <Services />
        <WhyUs />
        <HowItWorks />
      </>
    )
  }

  return <JourneyExperience />
}
