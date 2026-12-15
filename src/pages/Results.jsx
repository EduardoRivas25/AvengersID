import { useEffect, useState } from 'react'
import SectionPage from '../components/layout/SectionPage.jsx'
import Button from '../components/ui/Button.jsx'
import Panel from '../components/ui/Panel.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import { MINIGAMES } from '../data/minigames.js'
import { storage } from '../services/storage/index.js'

export default function Results() {
  const [completed, setCompleted] = useState(0)

  useEffect(() => {
    let active = true
    storage.get('minigames').then((minigames) => {
      if (active) setCompleted(Object.keys(minigames).length)
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <SectionPage
      title="Mis resultados"
      intro="Tu expediente está vacío. Aquí aparecerán tu personaje, tus marcas y tus insignias a medida que juegues."
      image="/images/ciudad.webp"
    >
      <Panel className="mt-9 p-6 backdrop-blur-md">
        <ProgressBar label="Minijuegos completados" value={completed} max={MINIGAMES.length} />
        <p className="mt-5 text-sm leading-relaxed text-muted">
          Tu progreso se guarda solo en este navegador. Si borras sus datos, también se borra el expediente.
        </p>
      </Panel>
      <Button to="/descubre" className="mt-7">Descubrir mi personaje</Button>
    </SectionPage>
  )
}
