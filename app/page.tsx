import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppFab } from '@/components/layout/WhatsAppFab'
import { Hero } from '@/components/sections/Hero'
import { TrustStrip } from '@/components/sections/TrustStrip'
import { ShippingJourney } from '@/components/shipping-journey/ShippingJourney'
import { Coverage } from '@/components/sections/Coverage'
import { Stats } from '@/components/sections/Stats'
import { FinalCta } from '@/components/sections/FinalCta'
import { QuoteForm } from '@/components/sections/QuoteForm'

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustStrip />
        <ShippingJourney />
        <Coverage />
        <Stats />
        <FinalCta />
        <QuoteForm />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}
