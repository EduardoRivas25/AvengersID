import Reveal from '../ui/Reveal.jsx'

const STEPS = [
  { title: 'Entra sin registrarte', text: 'Elige un alias si quieres. Tu progreso se guarda solo en tu navegador.' },
  { title: 'Responde y decide', text: 'Actúa como lo harías tú, no como lo haría tu héroe favorito.' },
  { title: 'Recibe tu tarjeta', text: 'Tu personaje, tu compatibilidad y tus tres rasgos más fuertes, listos para descargar.' },
]

export default function HowItWorks() {
  return (
    <section className="border-t border-line bg-surface py-20 lg:py-28">
      <div className="wrap">
        <Reveal>
          <h2 className="display text-[clamp(2rem,4.6vw,3.75rem)]">Cómo funciona</h2>
        </Reveal>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8 lg:mt-16 lg:gap-14">
          {STEPS.map(({ title, text }, index) => (
            <li key={title}>
              <Reveal delay={index * 0.12}>
                <span aria-hidden="true" className="font-tech text-5xl font-bold text-doom-400">{index + 1}</span>
                <h3 className="mt-5 border-t border-doom-400/40 pt-5 text-2xl font-semibold">{title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
