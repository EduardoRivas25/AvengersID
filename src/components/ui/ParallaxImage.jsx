import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

// Imagen decorativa a sangre que se desplaza un poco más lento que la página.
export default function ParallaxImage({ src, className = '', imageClassName = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])

  return (
    <div ref={ref} aria-hidden="true" className={`absolute inset-0 overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        style={{ y: reduced ? 0 : y }}
        className={`absolute inset-x-0 -top-[8%] h-[116%] w-full max-w-none object-cover ${imageClassName}`}
      />
    </div>
  )
}
