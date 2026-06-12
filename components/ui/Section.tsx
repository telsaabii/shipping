'use client'
import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
export function Section({ id, className = '', children }:
  { id?: string; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.section id={id} className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5 }}>
      {children}
    </motion.section>
  )
}
