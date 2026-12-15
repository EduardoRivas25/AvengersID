import { useEffect, useState } from 'react'
import { NavLink } from 'react-router'
import { NAV_ITEMS } from '../../data/navigation.js'
import Button from '../ui/Button.jsx'
import MobileNav from './MobileNav.jsx'
import Wordmark from './Wordmark.jsx'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-500 ${
        scrolled ? 'border-line bg-void/85 backdrop-blur-md' : 'border-transparent bg-linear-to-b from-void/80 to-transparent'
      }`}
    >
      <div className="wrap flex h-18 items-center justify-between gap-6">
        <Wordmark />
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {NAV_ITEMS.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `relative block py-2 text-[0.95rem] font-medium whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-doom-400 after:transition-transform after:duration-300 hover:text-white hover:after:scale-x-100 ${
                      isActive ? 'text-white after:scale-x-100' : 'text-steel/80 after:scale-x-0'
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden lg:block">
          <Button to="/descubre" className="min-h-11 px-5 py-2 whitespace-nowrap">Hacer el test</Button>
        </div>
        <MobileNav />
      </div>
    </header>
  )
}
