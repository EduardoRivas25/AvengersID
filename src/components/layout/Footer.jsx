import { Link } from 'react-router'
import { LEGAL } from '../../data/legal.js'
import { NAV_ITEMS } from '../../data/navigation.js'
import Wordmark from './Wordmark.jsx'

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
        <p className="mt-8 max-w-4xl text-sm leading-relaxed text-muted">{LEGAL.footerShort}</p>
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
