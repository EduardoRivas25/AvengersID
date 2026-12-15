import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef } from 'react'
import { FEATURED_CHARACTERS } from '../../data/characters/index.js'
import Reveal from '../ui/Reveal.jsx'

const ARROW =
  'grid size-12 place-items-center rounded-full border border-line text-steel transition-colors hover:border-doom-400 hover:bg-doom-900'

export default function CharacterStrip() {
  const listRef = useRef(null)
  const move = (direction) => {
    const list = listRef.current
    list.scrollBy({ left: direction * list.firstElementChild.offsetWidth * 1.5 })
  }

  return (
    <section className="overflow-hidden py-20 lg:py-32">
      <Reveal className="wrap flex flex-wrap items-end justify-between gap-8">
        <div className="max-w-2xl">
          <h2 className="display text-[clamp(2rem,4.6vw,3.75rem)]">Uno de ellos se parece a ti</h2>
          <p className="mt-6 text-lg leading-relaxed text-steel/85">
            Seis reliquias, seis formas de plantar cara. El resto del catálogo se revela con el test.
          </p>
        </div>
        <div className="flex gap-3">
          <button type="button" aria-label="Personajes anteriores" onClick={() => move(-1)} className={ARROW}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" aria-label="Personajes siguientes" onClick={() => move(1)} className={ARROW}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </Reveal>
      <ul
        ref={listRef}
        tabIndex={0}
        aria-label="Personajes destacados"
        className="mt-12 flex snap-x snap-mandatory scroll-px-(--edge) gap-5 overflow-x-auto scroll-smooth px-(--edge) py-2 [--edge:max(clamp(1.25rem,4vw,3.5rem),calc((100vw-96rem)/2+3.5rem))] [scrollbar-width:none]"
      >
        {FEATURED_CHARACTERS.map(({ id, name, line, image }) => (
          <li
            key={id}
            className="group relative aspect-3/4 w-[min(76vw,21rem)] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-500 hover:border-doom-400/70"
          >
            <img
              src={image}
              alt=""
              width="900"
              height="1200"
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-transform duration-1000 ease-out-soft group-hover:scale-108"
            />
            <div className="absolute inset-0 bg-linear-to-t from-void via-void/60 via-30% to-transparent to-55%" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <h3 className="text-2xl font-bold">{name}</h3>
              <p className="mt-2 leading-snug text-steel/85">{line}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
