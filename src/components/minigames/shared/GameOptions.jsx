import { DIFFICULTIES } from '../../../games/difficulty.js'

// Lo que se elige antes de empezar: dificultad y, en los juegos de disparos, ataque automático.
export default function GameOptions({ game, settings, onChange }) {
  return (
    <>
      <fieldset>
        <legend className="text-lg font-semibold">Dificultad</legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {DIFFICULTIES.map(({ id, name }) => (
            <label
              key={id}
              className="grid min-h-12 cursor-pointer place-items-center rounded-lg border border-line bg-void/60 px-2 text-center font-semibold transition-colors hover:border-doom-200 has-checked:border-doom-200 has-checked:bg-doom-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-doom-200"
            >
              <input type="radio" name="dificultad" value={id} checked={settings.difficulty === id} onChange={() => onChange({ difficulty: id })} className="sr-only" />
              {name}
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">{DIFFICULTIES.find(({ id }) => id === settings.difficulty).hint}</p>
      </fieldset>
      {game.auto && (
        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" checked={settings.auto} onChange={(event) => onChange({ auto: event.target.checked })} className="size-5 accent-doom-400" />
          <span>
            <strong className="font-semibold">Disparo automático.</strong> Ataca solo cuando hay un objetivo a tiro.
          </span>
        </label>
      )}
    </>
  )
}
