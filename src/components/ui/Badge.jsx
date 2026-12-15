export default function Badge({ className = '', ...props }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-doom-400/40 bg-doom-900/80 px-3.5 py-1.5 text-sm font-medium text-doom-200 ${className}`}
      {...props}
    />
  )
}
