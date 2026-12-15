import { motion } from 'framer-motion'
import { Fragment } from 'react'

// Titular que sube palabra a palabra desde detrás de una máscara.
export default function RevealHeading({ as = 'h2', children, className = '' }) {
  const Heading = motion[as]
  return (
    <Heading
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ staggerChildren: 0.06 }}
      className={`display ${className}`}
    >
      {children.split(' ').map((word, index) => (
        <Fragment key={index}>
          {index > 0 && ' '}
          <span className="-my-[0.14em] inline-block overflow-hidden py-[0.14em] align-bottom">
            <motion.span
              variants={{ hidden: { y: '115%', opacity: 0 }, visible: { y: 0, opacity: 1 } }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="inline-block"
            >
              {word}
            </motion.span>
          </span>
        </Fragment>
      ))}
    </Heading>
  )
}
