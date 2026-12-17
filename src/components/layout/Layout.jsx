import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useLocation, useOutlet } from 'react-router'
import AchievementNotice from './AchievementNotice.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'

export default function Layout() {
  const outlet = useOutlet()
  const { pathname } = useLocation()
  const mainRef = useRef(null)
  const previousPath = useRef(pathname)

  // Al cambiar de página: arriba del todo y foco en el contenido nuevo.
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#contenido"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-full bg-doom-600 px-5 py-3 font-semibold focus:translate-y-0"
      >
        Saltar al contenido
      </a>
      <Navbar />
      <main id="contenido" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        <motion.div
          key={pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <ErrorBoundary>{outlet}</ErrorBoundary>
        </motion.div>
      </main>
      <Footer />
      <AchievementNotice />
    </div>
  )
}
