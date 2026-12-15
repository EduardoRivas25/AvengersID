export default function ProgressBar({ label, value, max }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <span>{label}</span>
        <span className="text-muted tabular-nums">{value} de {max}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        className="h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full rounded-full bg-doom-400 transition-[width] duration-700" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
