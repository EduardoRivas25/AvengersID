import { Component } from 'react'
import Button from '../ui/Button.jsx'

// Evita la pantalla en negro si falla el render o la carga de una página.
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <section role="alert" className="wrap flex min-h-svh flex-col items-start justify-center py-32">
        <h1 className="display max-w-3xl text-[clamp(2.1rem,6vw,4.25rem)]">Algo no ha cargado bien</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-steel/85">
          Puede que una extensión del navegador, como un bloqueador de anuncios, haya frenado un archivo, o que se
          haya cortado la conexión. Tu progreso guardado sigue en este navegador.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4">
          <Button onClick={() => window.location.reload()}>Volver a cargar</Button>
          <Button href="/" variant="outline">Volver al inicio</Button>
        </div>
      </section>
    )
  }
}
