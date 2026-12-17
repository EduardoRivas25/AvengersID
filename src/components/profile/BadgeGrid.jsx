import { Lock } from 'lucide-react'
import BadgeIcon from './BadgeIcon.jsx'
import { formatShortDate } from './format.js'

export default function BadgeGrid({ badges }) {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
      {badges.map(({ id, name, description, icon, unlocked, date }) => (
        <li
          key={id}
          className={`flex gap-4 rounded-2xl border p-5 ${unlocked ? 'border-doom-400/50 bg-doom-900/40 shadow-[0_0_28px_-14px_var(--color-doom-400)]' : 'border-dashed border-line bg-surface/60'}`}
        >
          <span
            aria-hidden="true"
            className={`grid size-12 shrink-0 place-items-center rounded-full border ${unlocked ? 'border-doom-400 bg-doom-600 text-white' : 'border-line bg-void text-muted'}`}
          >
            {unlocked ? <BadgeIcon name={icon} /> : <Lock size={18} />}
          </span>
          <div className="min-w-0">
            <p className={`font-semibold ${unlocked ? '' : 'text-steel/75'}`}>{name}</p>
            <p className="mt-0.5 text-sm text-muted">{description}</p>
            <p className={`mt-1 text-sm ${unlocked ? 'text-doom-200' : 'text-muted'}`}>
              {unlocked ? (date ? `Desbloqueada el ${formatShortDate(date)}` : 'Desbloqueada') : 'Bloqueada'}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
