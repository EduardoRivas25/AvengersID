import { useEffect, useRef, useState } from 'react'
import { renderPng } from '../services/export/cardImage.js'

// Genera el PNG de cada formato la primera vez que se pide y lo conserva. Tenerlo listo de
// antemano importa: el menú nativo de compartir solo se abre justo después de una pulsación.
export function useCardImage(formatId, enabled) {
  const nodeRef = useRef(null)
  const urls = useRef([])
  const [images, setImages] = useState({})
  const image = images[formatId]

  useEffect(() => {
    if (!enabled || image) return undefined
    let active = true
    const save = (value) => active && setImages((current) => ({ ...current, [formatId]: value }))
    renderPng(nodeRef.current).then(
      (blob) => {
        if (!active) return
        const url = URL.createObjectURL(blob)
        urls.current.push(url)
        save({ blob, url })
      },
      () => save({ failed: true }),
    )
    return () => {
      active = false
    }
  }, [formatId, enabled, image])

  useEffect(() => {
    const created = urls.current
    return () => created.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const retry = () => setImages((current) => ({ ...current, [formatId]: undefined }))
  return { nodeRef, image, retry }
}
