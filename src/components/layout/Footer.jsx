import { Link } from 'react-router'
import { LEGAL } from '../../data/legal.js'
import { NAV_ITEMS } from '../../data/navigation.js'
import Wordmark from './Wordmark.jsx'

// Lucide retiró los iconos de marcas en la versión 1; este es su trazado anterior (licencia ISC).
function GithubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-5 shrink-0 text-doom-400 transition-colors group-hover:text-doom-200"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="border-t border-line bg-void">
      <div className="wrap py-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <Wordmark />
          <nav aria-label="Pie de página">
            <ul className="flex flex-wrap gap-x-7 gap-y-1">
              {NAV_ITEMS.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="block py-2 text-sm text-muted transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-8">
          <p className="text-steel">Creado por</p>
          <a
            href={LEGAL.authorUrl}
            target="_blank"
            rel="noopener noreferrer author"
            aria-label={`${LEGAL.author} en GitHub (se abre en una pestaña nueva)`}
            className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-doom-400/50 bg-doom-900/60 px-5 py-2 font-semibold text-white transition-colors hover:border-doom-200 hover:bg-doom-900"
          >
            <GithubIcon />
            {LEGAL.author}
          </a>
        </div>
        <p className="mt-6 max-w-4xl text-sm leading-relaxed text-muted">{LEGAL.footerShort}</p>
        <a
          href={LEGAL.licenseUrl}
          target="_blank"
          rel="noreferrer license"
          className="mt-3 inline-block py-1 text-sm text-doom-200 underline decoration-doom-600 underline-offset-4 hover:decoration-doom-200"
        >
          Ver la licencia {LEGAL.license}
        </a>
      </div>
    </footer>
  )
}
