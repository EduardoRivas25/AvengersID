import { useEffect, useState } from 'react'
import { DIFFICULTIES } from '../games/difficulty.js'
import { storage } from '../services/storage/index.js'

// Ajustes de los minijuegos, que se recuerdan entre partidas:
// { muted, difficulty, auto (ataque automático), keys: { [idJuego]: { [acción]: código } } }.
const read = (stored) => ({
  muted: stored?.muted === true,
  difficulty: DIFFICULTIES.some(({ id }) => id === stored?.difficulty) ? stored.difficulty : 'normal',
  // En táctil va activado de serie: deja el pulgar libre para los demás poderes.
  auto: typeof stored?.auto === 'boolean' ? stored.auto : window.matchMedia('(pointer: coarse)').matches,
  keys: stored?.keys && typeof stored.keys === 'object' ? stored.keys : {},
})

export function useGameSettings() {
  const [settings, setSettings] = useState(() => read(null))

  useEffect(() => {
    let active = true
    storage.get('settings').then((stored) => {
      if (active) setSettings(read(stored))
    })
    return () => {
      active = false
    }
  }, [])

  const change = (patch) => {
    setSettings((current) => ({ ...current, ...patch }))
    storage.update('settings', (stored) => ({ ...stored, ...patch }))
  }
  return [settings, change]
}
