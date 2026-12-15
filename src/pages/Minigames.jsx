import SectionPage from '../components/layout/SectionPage.jsx'
import MinigameVignette from '../components/minigames/MinigameVignette.jsx'
import Badge from '../components/ui/Badge.jsx'
import Panel from '../components/ui/Panel.jsx'
import { MINIGAMES } from '../data/minigames.js'

export default function Minigames() {
  return (
    <SectionPage
      title="Minijuegos"
      intro="Cinco pruebas en preparación. Cada una medirá algo distinto de ti y se sumará a tu perfil."
      image="/images/cubo.webp"
      imageClassName="lg:object-contain lg:object-right"
      badge={<Badge>Próximamente</Badge>}
    >
      <Panel as="ul" className="mt-9 divide-y divide-line px-6 backdrop-blur-md">
        {MINIGAMES.map(({ id, name, description }) => (
          <li key={id} className="flex items-center gap-4 py-4 sm:gap-5">
            <MinigameVignette id={id} className="w-16 shrink-0 sm:w-28" />
            <div>
              <h2 className="text-lg font-semibold">{name}</h2>
              <p className="text-muted">{description}</p>
            </div>
          </li>
        ))}
      </Panel>
    </SectionPage>
  )
}
