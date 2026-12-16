import { useEffect, useEffectEvent, useState } from 'react'
import { bindKey, canBind, keyName, mainKey } from '../../../utils/keyBindings.js'
import ActionIcon from './ActionIcon.jsx'

// Lista de acciones con su tecla. Al pulsar una, espera la tecla nueva.
export default function KeySettings({ controls, keys, onChange }) {
  const [waiting, setWaiting] = useState(null)
  const [notice, setNotice] = useState('')

  const onKey = useEffectEvent((event) => {
    // Nadie más atiende esta pulsación: ni los botones ni la pausa.
    event.preventDefault()
    event.stopImmediatePropagation()
    if (event.repeat) return
    if (event.code === 'Escape') {
      setNotice('')
    } else if (canBind(controls, event.code)) {
      const next = bindKey(controls, keys, waiting, event.code)
      const swapped = controls.actions.find((action) => action.id !== waiting && mainKey(action, next) !== mainKey(action, keys))
      setNotice(swapped ? `Esa tecla era de ${swapped.name}, que ahora usa ${keyName(mainKey(swapped, next))}.` : 'Tecla guardada.')
      onChange(next)
    } else {
      setNotice('Esa tecla no se puede usar. Prueba con otra.')
      return
    }
    setWaiting(null)
  })
  useEffect(() => {
    if (!waiting) return undefined
    const listener = (event) => onKey(event)
    window.addEventListener('keydown', listener, true)
    return () => window.removeEventListener('keydown', listener, true)
  }, [waiting])

  return (
    <div>
      <ul className="flex flex-wrap gap-2 text-sm">
        {controls.actions.map((action) => (
          <li key={action.id}>
            <button
              type="button"
              aria-label={`${action.name}: ${keyName(mainKey(action, keys))}. Cambiar la tecla`}
              onClick={() => {
                setNotice('')
                setWaiting(action.id)
              }}
              onBlur={() => setWaiting(null)}
              className={`flex min-h-11 items-center gap-2 rounded-lg border bg-void/60 px-3 py-2 transition-colors hover:border-doom-200 ${waiting === action.id ? 'border-doom-200' : 'border-line'}`}
            >
              <span className="text-doom-200"><ActionIcon name={action.icon} size={16} /></span>
              {action.name}
              <kbd className="min-w-8 rounded border border-white/25 bg-surface px-2 py-0.5 text-center font-sans font-bold">
                {waiting === action.id ? 'Pulsa una tecla' : keyName(mainKey(action, keys))}
              </kbd>
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-2 min-h-5 text-sm text-doom-200">{notice}</p>
      {Object.keys(keys).length > 0 && (
        <button
          type="button"
          onClick={() => {
            setNotice('Has vuelto a las teclas de serie.')
            onChange({})
          }}
          className="min-h-11 text-sm underline underline-offset-4 hover:text-doom-200"
        >
          Volver a las teclas de serie
        </button>
      )}
    </div>
  )
}
