import { profileChanges } from '../../utils/minigameProfile.js'

const signed = (value) => (value > 0 ? `+${value}` : `−${Math.abs(value)}`)

// Los ocho rasgos antes y después de los minijuegos. La marca clara señala dónde estaba cada uno.
export default function ProfileChanges({ result, className = '' }) {
  return (
    <ul className={`grid gap-x-12 gap-y-6 sm:grid-cols-2 ${className}`}>
      {profileChanges(result).map(({ id, name, before, after, games }) => (
        <li key={id}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-semibold">{name}</span>
            <span className="tabular-nums">
              {after !== before && (
                <>
                  <span className="sr-only">antes {before}, ahora </span>
                  <span aria-hidden="true" className="text-muted">{before} → </span>
                </>
              )}
              <strong>{after}</strong>
              {after !== before && <span className="ml-2 text-doom-200">({signed(after - before)})</span>}
            </span>
          </div>
          <div aria-hidden="true" className="relative mt-2 h-1.5 rounded-full bg-line">
            <div className="h-full rounded-full bg-doom-400" style={{ width: `${after}%` }} />
            {after !== before && (
              <div className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-steel" style={{ left: `${before}%` }} />
            )}
          </div>
          <p className="mt-2 text-sm text-muted">
            {games.length > 0 ? games.join(', ') : 'Todavía sin medir en los minijuegos'}
          </p>
        </li>
      ))}
    </ul>
  )
}
