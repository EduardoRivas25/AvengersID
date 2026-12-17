import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { DIFFICULTIES } from '../../data/difficulties.js'
import GlowCard from '../ui/GlowCard.jsx'

// Marcas de una categoría: «Recluta 5/5 · Vengador 8/10», o nada si no se ha jugado.
function Records({ records }) {
  const played = DIFFICULTIES.filter(({ id }) => records?.[id])
  if (played.length === 0) return <span className="mt-2 block text-sm text-muted">Sin jugar</span>
  return (
    <span className="mt-2 block text-sm text-doom-200 tabular-nums">
      {played.map(({ id, name }) => `${name} ${records[id].best.correct}/${records[id].best.total}`).join(' · ')}
    </span>
  )
}

export default function CategoryGrid({ categories, records }) {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
      {categories.map((category) => (
        <li key={category.id}>
          <GlowCard as={Link} to={`/trivia/${category.id}`} className="group flex h-full flex-col overflow-hidden">
            {category.image ? (
              <img src={category.image} alt="" width="900" height="1200" loading="lazy" className="aspect-[4/3] w-full object-cover object-top" />
            ) : (
              <span aria-hidden="true" className="display block px-5 pt-5 text-5xl text-doom-400">{category.year}</span>
            )}
            <span className="flex flex-1 flex-col p-5">
              <span className="flex items-start justify-between gap-3">
                <span className="text-xl font-semibold">{category.name}</span>
                <ChevronRight aria-hidden="true" size={20} className="mt-1 shrink-0 text-doom-400 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block flex-1 text-muted">{category.description}</span>
              <Records records={records?.[category.id]} />
            </span>
          </GlowCard>
        </li>
      ))}
    </ul>
  )
}
