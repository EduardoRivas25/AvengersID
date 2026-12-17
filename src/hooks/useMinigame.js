import { useEffect, useState } from 'react'
import { adjustOutcome } from '../games/difficulty.js'
import { reportEvent } from '../services/achievements/index.js'
import { storage } from '../services/storage/index.js'
import { addPlay, createPlay, validRecords } from '../utils/minigameRecords.js'

// Recorrido de un minijuego: portada, partida y resultado. Guarda cada partida terminada.
// `seed` identifica la partida: decide qué contenido sale y cambia al volver a jugar.
export function useMinigame(game) {
  const [state, setState] = useState({ phase: 'intro', seed: 0, play: null, previous: null })
  const [record, setRecord] = useState(null)

  useEffect(() => {
    let active = true
    storage.get('minigames').then((stored) => {
      if (active) setRecord(validRecords(stored)[game.id] ?? null)
    })
    return () => {
      active = false
    }
  }, [game.id])

  const start = () => setState({ phase: 'playing', seed: Date.now(), play: null, previous: record })
  const leave = () => setState((current) => ({ ...current, phase: 'intro' }))
  const finish = (outcome, difficulty) => {
    const play = createPlay(adjustOutcome(outcome, difficulty), Date.now())
    setState((current) => ({ ...current, phase: 'result', play }))
    setRecord(addPlay(record, play))
    storage.update('minigames', (stored) => ({
      ...stored,
      [game.id]: addPlay(validRecords(stored)[game.id], play),
    }))
    // Va detrás de la partida en la fila del almacenamiento, así que ya la cuenta.
    reportEvent('minigame')
  }

  return { ...state, record, start, leave, finish }
}
