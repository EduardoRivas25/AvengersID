// Hueco con diseño para cuando todavía no hay nada que enseñar: icono, explicación y un paso siguiente.
export default function EmptyState({ icon: Icon, title, children, action, className = '' }) {
  return (
    <div className={`flex flex-col items-start gap-4 rounded-2xl border border-dashed border-doom-700 bg-doom-900/25 p-6 sm:flex-row sm:p-7 ${className}`}>
      <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border border-doom-400/40 bg-void text-doom-400">
        <Icon size={22} />
      </span>
      <div className="min-w-0">
        <p className="text-lg font-semibold">{title}</p>
        <p className="mt-1 max-w-xl leading-relaxed text-muted">{children}</p>
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  )
}
