import { AnimatePresence, motion } from 'framer-motion'

export default function Toast({ message }) {
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
      <AnimatePresence>
        {message && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="rounded-full border border-doom-400/50 bg-raised px-6 py-3 text-sm font-medium shadow-2xl shadow-black"
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
