import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { useRef } from 'react'
import Button from '../ui/Button.jsx'
import ParticleField from './ParticleField.jsx'

const EASE = [0.16, 1, 0.3, 1]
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

  return (
    <section ref={ref} className="relative isolate flex min-h-svh items-end overflow-hidden lg:items-center">
      <motion.div style={{ y: reduced ? 0 : imageY }} className="absolute inset-0 -z-20">
        <motion.picture
          initial={{ opacity: 0, scale: 1.14 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2.4, ease: EASE }}
          className="block size-full"
        >
          <source media="(max-width: 1023px) and (orientation: portrait)" srcSet="/images/hero-mobile.webp" />
          <img
            src="/images/hero.webp"
            alt=""
            fetchPriority="high"
            className="size-full object-cover object-[78%_center] portrait:object-top"
          />
        </motion.picture>
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-void from-25% via-void/80 via-48% to-transparent to-72% lg:bg-linear-to-r lg:from-void/80 lg:from-0% lg:via-transparent lg:via-60% lg:to-100%" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-void to-transparent" />
      <ParticleField className="-z-10" />

      <motion.div
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
        className="wrap pt-28 pb-24 lg:pb-28"
      >
        <h1 className="uppercase">
          <motion.span
            {...rise(0.5)}
            className="display text-metal block text-[clamp(2.4rem,12.4vw,4.75rem)] lg:text-[clamp(4.5rem,8.3vw,9.5rem)]"
          >
            Avengers
          </motion.span>{' '}
          <motion.span
            {...rise(0.7)}
            className="font-tech mt-2 block text-[clamp(1.3rem,6.6vw,2.5rem)] font-bold tracking-[0.08em] text-doom-400 drop-shadow-[0_0_22px_rgb(61_220_99/0.55)] lg:text-[clamp(2.3rem,3.9vw,4.4rem)]"
          >
            Who are you?
          </motion.span>
        </h1>
        <motion.p {...rise(0.95)} className="mt-6 max-w-md text-lg leading-relaxed text-steel/90 lg:mt-8 lg:text-xl">
          Descubre tu identidad en el universo Marvel antes de que llegue el día del juicio.
        </motion.p>
        <motion.div {...rise(1.15)} className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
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
