const CELLS = Array.from({ length: 9 }, (_, index) => index)

// Cuadrícula de nueve luces que comparten el reto de memoria del test y el minijuego.
export default function LightGrid({ ref, lit, disabled, onPress }) {
  return (
    <div ref={ref} className="mx-auto grid max-w-72 grid-cols-3 gap-3">
      {CELLS.map((cell) => (
        <button
          key={cell}
          type="button"
          aria-label={`Casilla ${cell + 1}`}
          disabled={disabled}
          onClick={() => onPress(cell)}
          className={`aspect-square rounded-xl border transition-colors duration-200 disabled:cursor-default ${
            lit === cell
              ? 'border-doom-200 bg-doom-400 shadow-[0_0_32px_-4px_var(--color-doom-400)]'
              : 'border-line bg-surface/85 enabled:border-doom-600 enabled:hover:bg-doom-900'
          }`}
        />
      ))}
    </div>
  )
}
