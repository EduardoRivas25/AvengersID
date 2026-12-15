import SectionPage from '../components/layout/SectionPage.jsx'
import Button from '../components/ui/Button.jsx'

export default function NotFound() {
  return (
    <SectionPage
      title="Esta línea temporal no existe"
      intro="La página que buscas no está aquí o cambió de dirección."
      image="/images/ciudad.webp"
    >
      <Button to="/" className="mt-9">Volver al inicio</Button>
    </SectionPage>
  )
}
