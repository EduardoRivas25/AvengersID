import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { onAchievement } from '../../services/achievements/events.js'
import BadgeIcon from '../profile/BadgeIcon.jsx'

// Anuncia cada insignia nueva, de una en una, sin robar el foco.
export default function AchievementNotice() {
  const [queue, setQueue] = useState([])
  const current = queue[0]

  useEffect(() => onAchievement((achievement) => setQueue((items) => [...items, achievement])), [])

  useEffect(() => {
    if (!current) return undefined
    const timer = setTimeout(() => setQueue((items) => items.slice(1)), 4500)
    return () => clearTimeout(timer)
  }, [current])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 top-20 z-50 flex justify-center">
      <AnimatePresence mode="wait">
        {current && (
          <motion.p
            key={current.id}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="flex items-center gap-3 rounded-full border border-doom-400/60 bg-raised py-2 pr-6 pl-2 shadow-[0_0_40px_-10px_var(--color-doom-400)]"
          >
            <span className="grid size-10 place-items-center rounded-full bg-doom-600 text-white">
              <BadgeIcon name={current.icon} size={20} />
            </span>
            <span>
              <span className="block text-xs tracking-wide text-doom-200">Insignia desbloqueada</span>
              <span className="block font-semibold">{current.name}</span>
            </span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
