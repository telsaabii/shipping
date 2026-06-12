import { useRef, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// Total pinned scroll distance in px. ~1000px per beat feels deliberate without dragging.
const SCROLL_DISTANCE = 4000

export function useJourneyScroll(): {
  containerRef: RefObject<HTMLDivElement | null>
  progressRef: RefObject<number>
} {
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0)

  useGSAP(
    () => {
      const el = containerRef.current
      if (!el) return
      const panels = gsap.utils.toArray<HTMLElement>('.journey-panel', el)

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: `+=${SCROLL_DISTANCE}`,
          pin: true,
          scrub: 1,
          onUpdate: self => {
            progressRef.current = self.progress
          },
        },
      })

      // Cross-fade panels across four equal segments. Panel 0 is already visible;
      // each subsequent panel fades in as the previous fades out.
      const seg = 1 / panels.length
      panels.forEach((panel, i) => {
        if (i > 0) tl.to(panels[i - 1], { opacity: 0, duration: seg * 0.4 }, (i - 1) * seg + seg * 0.6)
        if (i > 0) tl.to(panel, { opacity: 1, duration: seg * 0.4 }, i * seg)
      })
    },
    { scope: containerRef }
  )

  return { containerRef, progressRef }
}
