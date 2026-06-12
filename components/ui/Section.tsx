'use client'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
export function Section({ id, className = '', children }:
  { id?: string; className?: string; children: ReactNode }) {
  return (
    <motion.section id={id} className={className}
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5 }}>
      {children}
    </motion.section>
  )
}
