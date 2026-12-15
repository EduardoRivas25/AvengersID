import { Menu, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router'
import { NAV_ITEMS } from '../../data/navigation.js'
import Wordmark from './Wordmark.jsx'

const TOGGLE = '-mr-2 flex min-h-11 items-center gap-2.5 px-2 font-medium'

export default function MobileNav() {
  const dialogRef = useRef(null)
  const close = () => dialogRef.current?.close()

  // Si la ventana crece hasta escritorio, el menú deja de tener sentido.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    const onChange = () => desktop.matches && close()
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [])

  return (
    <div className="lg:hidden">
      <button type="button" aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()} className={TOGGLE}>
        Menú
        <Menu aria-hidden="true" size={24} />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Menú"
        className="menu m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-void text-steel"
      >
        <div className="wrap flex min-h-full flex-col bg-[radial-gradient(90%_50%_at_100%_100%,var(--color-doom-900),transparent)] pb-10">
          <div className="flex h-18 shrink-0 items-center justify-between">
            <Wordmark onClick={close} />
            <button type="button" onClick={close} className={TOGGLE}>
              Cerrar
              <X aria-hidden="true" size={24} />
            </button>
          </div>
          <nav aria-label="Móvil" className="my-auto py-8">
            <ul>
              {NAV_ITEMS.map(({ to, label }) => (
                <li key={to} className="border-b border-line last:border-0">
                  <NavLink
                    to={to}
                    end={to === '/'}
                    onClick={close}
                    className={({ isActive }) =>
                      `display block py-5 text-2xl ${isActive ? 'text-doom-400' : 'text-steel'}`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </div>
  )
}
