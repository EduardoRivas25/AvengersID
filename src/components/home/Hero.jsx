import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { useRef } from 'react'
import Button from '../ui/Button.jsx'
import ParticleField from './ParticleField.jsx'

const EASE = [0.16, 1, 0.3, 1]
const TITLE = [...'Avengers']
const PICTURE = 'size-full object-cover object-[78%_center] portrait:object-top'
const PORTRAIT = '(max-width: 1023px) and (orientation: portrait)'
const SPRING = { stiffness: 50, damping: 20 }
const rise = (delay) => ({
  initial: { opacity: 0, y: 34 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.1, delay, ease: EASE },
})

export default function Hero() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '16%'])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '-14%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  // La figura se desplaza unos píxeles en contra del cursor para dar profundidad.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const figureX = useSpring(useTransform(pointerX, [-0.5, 0.5], [14, -14]), SPRING)
  const figureY = useSpring(useTransform(pointerY, [-0.5, 0.5], [9, -9]), SPRING)
  const onPointerMove = (event) => {
    if (reduced || event.pointerType !== 'mouse') return
    pointerX.set(event.clientX / window.innerWidth - 0.5)
    pointerY.set(event.clientY / window.innerHeight - 0.5)
  }

  return (
    <section ref={ref} onPointerMove={onPointerMove} className="relative isolate flex min-h-svh items-end overflow-hidden lg:items-center">
      <motion.div style={{ y: reduced ? 0 : imageY }} className="absolute inset-0 -z-20">
        <motion.div
          initial={{ opacity: 0, scale: 1.16 }}
          animate={{ opacity: 1, scale: 1.03 }}
          transition={{ duration: 2.4, ease: EASE }}
          style={{ x: figureX, y: figureY }}
          className="relative size-full"
        >
          <picture>
            <source media={PORTRAIT} srcSet="/images/hero-mobile.webp" />
            <img src="/images/hero.webp" alt="" fetchPriority="high" className={PICTURE} />
          </picture>
          {/* Halo de los ojos: misma proporción y encuadre que la imagen, para que encaje encima */}
          <picture className="animate-pulse-glow absolute inset-0 mix-blend-screen">
            <source media={PORTRAIT} srcSet="/images/hero-mobile-brillo.webp" />
            <img src="/images/hero-brillo.webp" alt="" className={PICTURE} />
          </picture>
        </motion.div>
        <div aria-hidden="true" className="mist absolute inset-0" />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-void from-25% via-void/80 via-48% to-transparent to-72% lg:bg-linear-to-r lg:from-void/80 lg:from-0% lg:via-transparent lg:via-60% lg:to-100%" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-void to-transparent" />
      <ParticleField className="-z-10" />

      <motion.div
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
        className="wrap pt-28 pb-24 lg:pb-28"
      >
        <h1 className="uppercase">
          <span className="sr-only">Avengers: </span>
          <span
            aria-hidden="true"
            className="display block text-[clamp(2.4rem,12.4vw,4.75rem)] whitespace-nowrap lg:text-[clamp(4.5rem,8.3vw,9.5rem)]"
          >
            {TITLE.map((letter, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, y: '0.45em', scale: 1.25 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.9, delay: 0.4 + index * 0.07, ease: EASE }}
                className="text-metal inline-block"
              >
                {letter}
              </motion.span>
            ))}
          </span>
          <motion.span
            {...rise(1)}
            className="font-tech mt-2 block text-[clamp(1.3rem,6.6vw,2.5rem)] font-bold tracking-[0.08em] text-doom-400 drop-shadow-[0_0_22px_rgb(61_220_99/0.55)] lg:text-[clamp(2.3rem,3.9vw,4.4rem)]"
          >
            Who are you?
          </motion.span>
        </h1>
        <motion.p {...rise(1.2)} className="mt-6 max-w-md text-lg leading-relaxed text-steel/90 lg:mt-8 lg:text-xl">
          Descubre tu identidad en el universo Marvel antes de que llegue el día del juicio.
        </motion.p>
        <motion.div {...rise(1.4)} className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
          <Button to="/descubre">Descubrir mi personaje</Button>
          <Button href="#desafios" variant="outline">Explorar desafíos</Button>
        </motion.div>
      </motion.div>

      <a
        href="#test"
        aria-label="Bajar al contenido"
        className="absolute bottom-5 left-[max(calc(clamp(1.25rem,4vw,3.5rem)-0.6rem),calc((100vw-96rem)/2+2.9rem))] grid size-11 place-items-center text-steel/80 transition-colors hover:text-doom-200"
      >
        <ArrowDown aria-hidden="true" strokeWidth={1.5} size={30} className="animate-nudge" />
      </a>
    </section>
  )
}
