import { motion } from 'framer-motion'
import { usePageTitle } from '../../hooks/usePageTitle.js'

// Cabecera común de las secciones interiores: imagen a sangre, título y contenido.
export default function SectionPage({ title, intro, image, imageClassName = '', badge, children }) {
  usePageTitle(title)
  return (
    <section className="relative isolate flex min-h-svh items-end overflow-hidden">
      <img
        src={image}
        alt=""
        className={`absolute inset-0 -z-20 size-full animate-drift object-cover ${imageClassName}`}
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-void via-void/75 to-void/20 lg:bg-linear-to-r lg:via-void/70 lg:to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-linear-to-t from-void to-transparent" />
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="wrap pt-32 pb-16 lg:pb-24"
      >
        <div className="max-w-2xl">
          {badge}
          <h1 className="display mt-5 text-[clamp(2.1rem,6vw,4.25rem)]">{title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-steel/85">{intro}</p>
          {children}
        </div>
      </motion.div>
    </section>
  )
}
