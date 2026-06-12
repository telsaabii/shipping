import { activeConfig as c } from '@/config/active'
import { MessageCircle } from 'lucide-react'

export function WhatsAppFab() {
  return (
    <a
      href={`https://wa.me/${c.contact.whatsapp}`}
      aria-label="Chat on WhatsApp"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg motion-safe:hover:scale-105"
    >
      <MessageCircle className="h-7 w-7 text-white" />
    </a>
  )
}
