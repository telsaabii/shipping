import type { Metadata } from 'next'
import { Poppins, Inter } from 'next/font/google'
import { activeConfig } from '@/config/active'
import { themeToCssVars } from '@/lib/theme'
import './globals.css'

const heading = Poppins({ subsets: ['latin'], weight: ['600','700','800'], variable: '--font-heading' })
const body = Inter({ subsets: ['latin'], variable: '--font-body' })

export const metadata: Metadata = {
  title: `${activeConfig.company.name} — ${activeConfig.company.tagline}`,
  description: activeConfig.hero.subhead,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`} suppressHydrationWarning>
      <body style={themeToCssVars(activeConfig.theme)} className="bg-[var(--navy-900)] text-white antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
