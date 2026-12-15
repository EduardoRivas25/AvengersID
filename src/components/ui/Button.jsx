import { Link } from 'react-router'

const BASE =
  'group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border px-7 py-3 text-center text-sm font-semibold tracking-wide transition duration-300 ease-out-soft active:scale-[0.97]'

const VARIANTS = {
  primary:
    'sheen border-doom-400/50 bg-doom-600 text-white shadow-[0_0_28px_-8px_var(--color-doom-400)] hover:bg-doom-700 hover:shadow-[0_0_44px_-4px_var(--color-doom-400)]',
  outline:
    'border-doom-400/70 bg-void/40 text-white backdrop-blur-sm hover:border-doom-200 hover:bg-doom-900/80',
}

// Con `to` navega dentro de la app, con `href` es un enlace normal y sin ninguno es un botón.
export default function Button({ to, href, variant = 'primary', className = '', ...props }) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`
  if (to) return <Link to={to} className={classes} {...props} />
  if (href) return <a href={href} className={classes} {...props} />
  return <button type="button" className={classes} {...props} />
}
