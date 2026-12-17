import { useEffect, useState } from 'react'
import { getCharacter } from '../data/characters/index.js'
import { storage } from '../services/storage/index.js'
import { validRecords } from '../utils/minigameRecords.js'

// Se ignoran los resultados de personajes que ya no estén en el catálogo y las partidas que no se entiendan.
export const cleanProgress = (loaded) => ({
  ...loaded,
  results: loaded.results.filter(({ characterId }) => getCharacter(characterId)),
  minigames: validRecords(loaded.minigames),
})

// Todo lo guardado, o null mientras se lee.
export function useProgress() {
  const [data, setData] = useState(null)

  useEffect(() => {
    let active = true
    storage.load().then((loaded) => {
      if (active) setData(cleanProgress(loaded))
    })
    return () => {
      active = false
    }
  }, [])

  return data
}
