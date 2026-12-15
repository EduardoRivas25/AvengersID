import SectionPage from '../components/layout/SectionPage.jsx'
import Badge from '../components/ui/Badge.jsx'
import Panel from '../components/ui/Panel.jsx'
import { DIFFICULTIES } from '../data/difficulties.js'

export default function Trivia() {
  return (
    <SectionPage
      title="Trivia Marvel"
      intro="Las preguntas están en preparación. Podrás elegir personaje o película y medirte en tres dificultades."
      image="/images/archivo.webp"
      badge={<Badge>Próximamente</Badge>}
    >
      <Panel as="ul" className="mt-9 divide-y divide-line px-6 backdrop-blur-md">
        {DIFFICULTIES.map(({ id, name, questions }) => (
          <li key={id} className="flex items-baseline justify-between gap-4 py-4">
            <span className="text-lg font-semibold">{name}</span>
            <span className="text-muted">{questions} preguntas</span>
          </li>
        ))}
      </Panel>
    </SectionPage>
  )
}
