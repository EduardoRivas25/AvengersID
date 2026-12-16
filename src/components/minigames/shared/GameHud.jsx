import { Heart } from 'lucide-react'

function Meter({ value, className = 'bg-doom-400' }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-void/70 ring-1 ring-white/15">
      <div className={`h-full rounded-full transition-[width] duration-150 ${className}`} style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  )
}

// Marcador de la partida. `hud` lo prepara cada juego; aquí solo se enseña lo que traiga:
// hearts, stats, progress, boss, meter y banner.
export default function GameHud({ hud }) {
  const { hearts, stats, progress, boss, meter, banner } = hud
  return (
    <div className="pointer-events-none absolute inset-0 p-[max(0.75rem,env(safe-area-inset-top))_max(0.75rem,env(safe-area-inset-right))_0_max(0.75rem,env(safe-area-inset-left))] text-sm [text-shadow:0_1px_4px_#000] sm:p-5">
      <div className="pr-32 sm:pr-40">
        {hearts && (
          <div role="img" aria-label={`${hearts.label}: ${hearts.value}`} className="flex flex-wrap gap-1">
            {Array.from({ length: hearts.max }, (_, index) => (
              <Heart
                key={index}
                size={22}
                className={index < hearts.value ? 'fill-doom-400 text-doom-200 drop-shadow-[0_0_6px_var(--color-doom-400)]' : 'fill-void/60 text-white/30'}
              />
            ))}
          </div>
        )}
        <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {stats.map(({ label, value }) => (
            <div key={label} className="flex items-baseline gap-1.5">
              <dt className="text-steel/75">{label}</dt>
              <dd className="font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {meter && (
          <div className="mt-2 w-36">
            <p className="mb-1 text-steel/75">{meter.label}</p>
            <Meter value={meter.value} className="bg-doom-200" />
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 top-28 mx-auto w-[min(26rem,70vw)] text-center sm:top-5">
        {boss ? (
          <>
            <p className="mb-1 font-bold">{boss.name}</p>
            <Meter value={boss.value} className="bg-[#ff6b4a]" />
          </>
        ) : (
          progress != null && <Meter value={progress} />
        )}
      </div>

      <p role="status" className="absolute inset-x-4 top-[24%] text-center text-xl font-bold text-balance sm:text-3xl">
        {banner && <span key={banner} className="game-banner inline-block">{banner}</span>}
      </p>
    </div>
  )
}
