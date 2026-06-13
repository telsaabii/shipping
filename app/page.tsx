import { Hero } from '@/components/sections/Hero'
import { Journey } from '@/components/sections/journey/Journey'
import { Services } from '@/components/sections/services/Services'
import { TrustStrip } from '@/components/sections/trust/TrustStrip'
import { Contact } from '@/components/sections/contact/Contact'
import { Footer } from '@/components/layout/Footer'

export default function Page() {
  return (
    <>
      <main>
        <Hero />
        <Journey />
        <Services />
        <TrustStrip />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
