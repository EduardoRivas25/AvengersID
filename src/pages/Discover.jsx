import SectionPage from '../components/layout/SectionPage.jsx'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'

export default function Discover() {
  return (
    <SectionPage
      title="Descubre tu personaje"
      intro="El test todavía se está forjando. Cuando abra, responderás a situaciones del universo Marvel y verás qué héroe comparte tu forma de actuar."
      image="/images/hero.webp"
      imageClassName="object-[78%_center]"
      badge={<Badge>Próximamente</Badge>}
    >
      <Button to="/" variant="outline" className="mt-9">Volver al inicio</Button>
    </SectionPage>
  )
}
