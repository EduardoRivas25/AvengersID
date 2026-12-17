import { ArrowRight, TriangleAlert } from 'lucide-react'
import SectionPage from '../layout/SectionPage.jsx'
import Badge from '../ui/Badge.jsx'
import Button from '../ui/Button.jsx'
import Panel from '../ui/Panel.jsx'

// Aviso antes de entrar en una categoría: nadie ve un spoiler sin haberlo aceptado.
export default function SpoilerGate({ category, image, imageClassName, onAccept }) {
  return (
    <SectionPage
      title={category.name}
      intro={category.description}
      image={image}
      imageClassName={imageClassName}
      badge={
        <Badge>
          <TriangleAlert aria-hidden="true" size={16} />
          Aviso de spoilers
        </Badge>
      }
    >
      <Panel className="mt-8 p-6 backdrop-blur-md">
        <h2 className="text-lg font-semibold">Antes de entrar</h2>
        <p className="mt-2 leading-relaxed text-steel/90">{category.spoilers}</p>
        <p className="mt-2 text-sm text-muted">Si todavía no la has visto, quizá prefieras otra categoría.</p>
      </Panel>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-4">
        <Button onClick={onAccept}>
          Entrar igualmente
          <ArrowRight aria-hidden="true" size={18} className="transition-transform group-hover:translate-x-1" />
        </Button>
        <Button to="/trivia" variant="outline">Elegir otra categoría</Button>
      </div>
    </SectionPage>
  )
}
