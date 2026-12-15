import { motion, useScroll } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef } from 'react'
import { ATTRIBUTE_NAMES } from '../../data/attributes.js'
import { FEATURED_CHARACTERS } from '../../data/characters/index.js'
import GlowCard from '../ui/GlowCard.jsx'
import Reveal from '../ui/Reveal.jsx'
import RevealHeading from '../ui/RevealHeading.jsx'

const ARROW =
  'grid size-12 place-items-center rounded-full border border-line text-steel transition duration-300 hover:border-doom-400 hover:bg-doom-900 hover:shadow-[0_0_24px_-6px_var(--color-doom-400)] active:scale-95'

export default function CharacterStrip() {
  const listRef = useRef(null)
  const { scrollXProgress } = useScroll({ container: listRef })
  const move = (direction) => {
    const list = listRef.current
    list.scrollBy({ left: direction * list.firstElementChild.offsetWidth * 1.5 })
  }

  return (
    <section className="overflow-hidden py-20 lg:py-32">
      <div className="wrap flex flex-wrap items-end justify-between gap-8">
        <div className="max-w-2xl">
          <RevealHeading className="text-[clamp(2rem,4.6vw,3.75rem)]">Uno de ellos se parece a ti</RevealHeading>
          <Reveal delay={0.2}>
            <p className="mt-6 text-lg leading-relaxed text-steel/85">
              Seis reliquias, seis formas de plantar cara. El resto del catálogo se revela con el test.
            </p>
          </Reveal>
        </div>
        <div className="flex gap-3">
          <button type="button" aria-label="Personajes anteriores" onClick={() => move(-1)} className={ARROW}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" aria-label="Personajes siguientes" onClick={() => move(1)} className={ARROW}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul
        ref={listRef}
        tabIndex={0}
        aria-label="Personajes destacados"
        className="relative mt-8 flex snap-x snap-mandatory scroll-px-(--edge) gap-5 overflow-x-auto scroll-smooth px-(--edge) py-8 [--edge:max(clamp(1.25rem,4vw,3.5rem),calc((100vw-96rem)/2+3.5rem))] [scrollbar-width:none]"
      >
        {FEATURED_CHARACTERS.map(({ id, name, line, image, topAttributes }, index) => (
          <motion.li
            key={id}
            initial={{ opacity: 0, x: 90 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.9, delay: Math.min(index, 3) * 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="w-[min(76vw,21rem)] shrink-0 snap-start"
          >
            <GlowCard tilt className="group aspect-3/4">
              <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
                <img
                  src={image}
                  alt=""
                  width="900"
                  height="1200"
                  loading="lazy"
                  className="glow-card-image absolute inset-x-0 -top-[4%] size-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-void via-void/80 via-38% to-transparent to-66%" />
                <div className="glow-card-shine absolute inset-0" />
              </div>
              <div className="glow-card-front absolute inset-x-0 bottom-0 p-6">
                <h3 className="text-2xl font-bold">{name}</h3>
                <p className="mt-2 leading-snug text-steel/85">{line}</p>
                <p className="mt-4 border-t border-doom-400/35 pt-3 text-sm font-medium text-doom-200">
                  {topAttributes.map((attribute) => ATTRIBUTE_NAMES[attribute]).join(', ')}
                </p>
              </div>
            </GlowCard>
          </motion.li>
        ))}
      </ul>
      <div aria-hidden="true" className="wrap">
        <div className="h-0.5 overflow-hidden rounded-full bg-line">
          <motion.div style={{ scaleX: scrollXProgress }} className="h-full origin-left bg-doom-400" />
        </div>
      </div>
    </section>
  )
}
