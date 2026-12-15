// Miniatura animada de cada minijuego. Todo es SVG y CSS; con movimiento reducido
// queda la imagen completa y quieta.
const delay = (seconds) => ({ animationDelay: `${seconds}s` })

const MEMORY_ORDER = [1, 8, 5, 12]
const MEMORY_CELLS = Array.from({ length: 15 }, (_, index) => index)

const VIGNETTES = {
  inteligencia: (
    <>
      <path d="M22 62 38 32l16 30Z" />
      <rect x="66" y="33" width="28" height="28" rx="2" />
      <path d="M106 62l16-30 16 30Z" />
      <rect x="150" y="33" width="28" height="28" rx="2" strokeDasharray="4 5" className="opacity-50" />
      <rect x="150" y="33" width="28" height="28" rx="2" className="vg-solve fill-doom-400/30 stroke-doom-200" />
    </>
  ),
  memoria: MEMORY_CELLS.map((cell) => {
    const step = MEMORY_ORDER.indexOf(cell)
    const box = { x: 42 + (cell % 5) * 24, y: 14 + Math.floor(cell / 5) * 24, width: 18, height: 18, rx: 3 }
    return (
      <g key={cell}>
        <rect {...box} className="opacity-45" />
        {step >= 0 && <rect {...box} className="vg-light fill-doom-400 stroke-doom-200" style={delay(step * 0.55)} />}
      </g>
    )
  }),
  reaccion: (
    <>
      <circle cx="100" cy="48" r="32" className="opacity-35" />
      <circle cx="100" cy="48" r="32" pathLength="100" strokeDasharray="100" transform="rotate(-90 100 48)" strokeWidth="3.5" className="vg-clock stroke-doom-200" />
      <path d="m104 28-14 23h10l-4 17 15-24h-10Z" className="vg-beat fill-doom-400/40 stroke-doom-200" />
    </>
  ),
  estrategia: (
    <>
      <path d="M30 22 88 44M28 74l60-22M172 24l-60 20M170 76l-58-24" strokeDasharray="5 6" className="vg-advance" />
      <path d="M30 14v16M22 22h16M28 66v16M20 74h16M172 16v16M164 24h16M170 68v16M162 76h16" className="opacity-60" />
      <path d="m100 26 19 11v22l-19 11-19-11V37Z" className="fill-doom-400/20 stroke-doom-200" />
      <path d="m100 37 9 5.500v11L100 59l-9-5.500v-11Z" className="vg-beat fill-doom-400/50 stroke-doom-200" />
    </>
  ),
  multiverso: (
    <>
      <path d="M14 48h52" />
      {['M66 48c28 0 26-32 56-32h62', 'M66 48h118', 'M66 48c28 0 26 32 56 32h62'].map((path, index) => (
        <g key={path}>
          <path d={path} className="opacity-30" />
          <path d={path} pathLength="100" strokeDasharray="100" className="vg-branch stroke-doom-200" style={delay(index * 1.6)} />
        </g>
      ))}
      <circle cx="66" cy="48" r="5" className="fill-doom-400 stroke-doom-200" />
    </>
  ),
}

export default function MinigameVignette({ id, className = '' }) {
  return (
    <svg
      viewBox="0 0 200 96"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`stroke-doom-400 ${className}`}
    >
      {VIGNETTES[id]}
    </svg>
  )
}
