'use client'
import { useEffect, useRef, useState } from 'react'
export function Counter({ value, suffix = '', reducedMotion = false }:
  { value: number; suffix?: string; reducedMotion?: boolean }) {
  const [n, setN] = useState(reducedMotion ? value : 0)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (reducedMotion) { setN(value); return }
    let raf = 0, start = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const tick = (t: number) => {
        start ||= t
        const p = Math.min((t - start) / 1200, 1)
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    if (ref.current) io.observe(ref.current)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [value, reducedMotion])
  return <span ref={ref}>{n.toLocaleString('en-US')}{suffix}</span>
}
