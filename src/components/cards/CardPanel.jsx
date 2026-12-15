import { useInView } from 'framer-motion'
import { Download, Link2, Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { CARD_FORMATS } from '../../data/cardFormats.js'
import { getCharacter } from '../../data/characters/index.js'
import { useCardImage } from '../../hooks/useCardImage.js'
import { useToast } from '../../hooks/useToast.js'
import { copyLink, hasShareSheet, shareCard } from '../../services/share/index.js'
import { encodeResult } from '../../utils/resultCode.js'
import Button from '../ui/Button.jsx'
import Toast from '../ui/Toast.jsx'
import CharacterCard from './CharacterCard.jsx'

const MESSAGES = {
  copied: 'Enlace copiado. Pásalo a tu equipo.',
  failed: 'No se pudo copiar. Abre tu página pública y copia su dirección.',
}

export default function CardPanel({ ref, result }) {
  const contentRef = useRef(null)
  const visible = useInView(contentRef, { once: true, margin: '200px' })
  const [format, setFormat] = useState(CARD_FORMATS[0])
  const { nodeRef, image, retry } = useCardImage(format.id, visible)
  const [message, setMessage] = useToast()

  const { name } = getCharacter(result.characterId)
  const path = `/r/${encodeResult(result)}`
  const url = window.location.origin + path
  const fileName = `who-are-you-${result.characterId}-${format.width}x${format.height}.png`

  const copy = async () => setMessage(MESSAGES[await copyLink(url)])
  const share = async () => {
    const outcome = await shareCard({
      title: 'Avengers: Who Are You?',
      text: `Mi personaje es ${name}, con un ${result.compatibility}% de compatibilidad. ¿Y el tuyo?`,
      url,
      file: image?.blob && new File([image.blob], fileName, { type: 'image/png' }),
    })
    setMessage(MESSAGES[outcome] ?? '')
  }

  return (
    <section ref={ref} aria-labelledby="tarjeta" className="relative scroll-mt-18 border-t border-line bg-surface">
      <div ref={contentRef} className="wrap grid gap-10 py-16 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-16 lg:py-24">
        <div>
          <h2 id="tarjeta" className="display text-[clamp(1.9rem,4.5vw,3.5rem)]">Llévate tu tarjeta</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-steel/85">
            Elige el formato, descárgala y enséñasela a tu equipo.
          </p>

          <fieldset className="mt-8">
            <legend className="font-semibold">Formato</legend>
            <div className="mt-3 grid max-w-xl grid-cols-3 gap-3">
              {CARD_FORMATS.map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-line bg-void/60 px-2 py-4 text-center transition-colors hover:border-doom-400/60 has-checked:border-doom-400 has-checked:bg-doom-900 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-doom-200"
                >
                  <input
                    type="radio"
                    name="formato"
                    checked={option.id === format.id}
                    onChange={() => setFormat(option)}
                    className="sr-only"
                  />
                  <span aria-hidden="true" className="flex h-14 items-center">
                    <span
                      className="w-8 rounded-sm border-2 border-doom-200"
                      style={{ aspectRatio: option.width / option.height }}
                    />
                  </span>
                  <span>
                    <span className="block font-semibold">{option.name}</span>
                    <span className="block text-xs whitespace-nowrap text-muted tabular-nums sm:text-sm">{option.width} × {option.height}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            {image?.url ? (
              <Button href={image.url} download={fileName}>
                <Download aria-hidden="true" size={18} />
                Descargar PNG
              </Button>
            ) : (
              <Button disabled className="disabled:cursor-default disabled:opacity-60">
                <Download aria-hidden="true" size={18} />
                {image?.failed ? 'Descarga no disponible' : 'Preparando la tarjeta'}
              </Button>
            )}
            {hasShareSheet() && (
              <Button variant="outline" onClick={share}>
                <Share2 aria-hidden="true" size={18} />
                Compartir
              </Button>
            )}
            <Button variant="outline" onClick={copy}>
              <Link2 aria-hidden="true" size={18} />
              Copiar enlace
            </Button>
          </div>

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted">
            Quien abra el enlace verá tu resultado{result.alias && ' y tu alias'}.{' '}
            <Link
              to={path}
              target="_blank"
              className="text-doom-200 underline decoration-doom-600 underline-offset-4 hover:decoration-doom-200"
            >
              Ver mi página pública
            </Link>
          </p>
        </div>

        <div className="flex h-[min(36rem,80svh)] items-center justify-center">
          {image?.url ? (
            <img
              src={image.url}
              alt={`Tarjeta de ${name} con un ${result.compatibility}% de compatibilidad`}
              width={format.width}
              height={format.height}
              className="h-auto max-h-full w-auto max-w-full rounded-2xl border border-line shadow-2xl shadow-black"
            />
          ) : (
            <div
              role="status"
              className="flex max-h-full w-full flex-col items-center justify-center gap-5 rounded-2xl border border-line bg-void p-6 text-center text-muted"
              style={{ aspectRatio: format.width / format.height, maxWidth: `calc(min(36rem, 80svh) * ${format.width / format.height})` }}
            >
              {image?.failed ? (
                <>
                  <p>No se pudo crear la imagen. El enlace a tu resultado sigue funcionando.</p>
                  <Button variant="outline" onClick={retry}>Intentarlo de nuevo</Button>
                </>
              ) : (
                <p>Preparando la tarjeta</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* La tarjeta real, a tamaño completo y fuera de la vista: de aquí sale el PNG. */}
      {visible && (
        <div aria-hidden="true" className="pointer-events-none fixed top-0 left-[-9999px]">
          <CharacterCard ref={nodeRef} result={result} format={format} />
        </div>
      )}
      <Toast message={message} />
    </section>
  )
}
