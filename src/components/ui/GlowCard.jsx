// Tarjeta con un borde verde que sigue al cursor y, con `tilt`, una leve inclinación 3D.
// Solo reacciona al ratón: en táctil queda quieta. Los estilos están en styles/index.css.
export default function GlowCard({ as: Tag = 'div', tilt = false, className = '', ...props }) {
  const onPointerMove = (event) => {
    if (event.pointerType !== 'mouse') return
    const card = event.currentTarget
    const box = card.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    card.style.setProperty('--x', x.toFixed(3))
    card.style.setProperty('--y', y.toFixed(3))
  }
  const onPointerLeave = (event) => {
    event.currentTarget.style.removeProperty('--x')
    event.currentTarget.style.removeProperty('--y')
  }

  return (
    <Tag
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`glow-card ${tilt ? 'glow-card-tilt' : ''} rounded-2xl border border-line bg-surface ${className}`}
      {...props}
    />
  )
}
