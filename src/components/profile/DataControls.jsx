import { Download, Trash2, TriangleAlert, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { reportEvent } from '../../services/achievements/index.js'
import { BACKUP_MAX_BYTES, backupFileName, createBackup, parseBackup } from '../../services/storage/backup.js'
import { storage } from '../../services/storage/index.js'
import { REVIEW_EVENT } from '../../utils/achievements.js'
import Button from '../ui/Button.jsx'
import Panel from '../ui/Panel.jsx'

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`

// Resumen de una copia antes de importarla.
function describe(data) {
  const trivia = Object.values(data.trivia).reduce((sum, levels) => sum + Object.keys(levels ?? {}).length, 0)
  return [
    plural(data.results.length, 'resultado', 'resultados'),
    plural(Object.keys(data.minigames).length, 'minijuego', 'minijuegos'),
    plural(trivia, 'marca de trivia', 'marcas de trivia'),
    plural(data.achievements.length, 'insignia', 'insignias'),
  ].join(', ')
}

function download(text, fileName) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Exportar, importar y borrar el progreso. Importar y borrar piden confirmación en la propia página.
export default function DataControls({ onChange }) {
  const [confirming, setConfirming] = useState(null) // null | { kind: 'import', data } | { kind: 'delete' }
  const [message, setMessage] = useState(null) // { text, error }
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)
  const confirmRef = useRef(null)
  const returnFocus = useRef(null)

  useEffect(() => {
    if (confirming) confirmRef.current?.focus()
  }, [confirming])

  const close = () => {
    setConfirming(null)
    returnFocus.current?.focus()
  }

  const exportData = async () => {
    const now = Date.now()
    const data = await storage.load()
    download(JSON.stringify(createBackup(data, now), null, 2), backupFileName(now))
    setMessage({ text: 'Copia descargada. Guárdala para recuperar tu expediente en otro navegador o dispositivo.' })
  }

  const pickFile = async (event) => {
    const [file] = event.target.files
    event.target.value = ''
    if (!file) return
    if (file.size > BACKUP_MAX_BYTES) {
      setMessage({ text: 'El archivo es demasiado grande para ser una copia del expediente.', error: true })
      return
    }
    const parsed = parseBackup(await file.text())
    if (parsed.error) {
      setMessage({ text: parsed.error, error: true })
      return
    }
    setMessage(null)
    returnFocus.current = fileRef.current?.nextElementSibling ?? null
    setConfirming({ kind: 'import', data: parsed.data })
  }

  const confirm = async () => {
    setBusy(true)
    if (confirming.kind === 'import') {
      await storage.replace(confirming.data)
      await reportEvent(REVIEW_EVENT, { notify: false })
      setMessage({ text: 'Copia importada. Tu expediente está al día.' })
    } else {
      await storage.clearProgress()
      setMessage({ text: 'Progreso borrado. Los ajustes de los minijuegos se conservan.' })
    }
    setBusy(false)
    close()
    onChange()
  }

  return (
    <>
      <Panel className="mt-8 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
          <Button onClick={exportData}>
            <Download aria-hidden="true" size={18} />
            Exportar copia
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={pickFile} className="sr-only" tabIndex={-1} aria-hidden="true" />
          <Button variant="outline" onClick={() => fileRef.current.click()}>
            <Upload aria-hidden="true" size={18} />
            Importar copia
          </Button>
          <Button
            variant="outline"
            className="border-red-400/60 hover:border-red-300 hover:bg-red-950/60"
            onClick={(event) => {
              returnFocus.current = event.currentTarget
              setMessage(null)
              setConfirming({ kind: 'delete' })
            }}
          >
            <Trash2 aria-hidden="true" size={18} />
            Borrar mi progreso
          </Button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Tu progreso se guarda solo en este navegador y no necesitas registrarte. La copia es un archivo JSON con tus
          resultados, marcas, puntuaciones, insignias y ajustes.
        </p>
        <p role="status" className={`text-sm ${message ? 'mt-4' : ''} ${message?.error ? 'text-red-300' : 'text-doom-200'}`}>
          {message?.text}
        </p>
      </Panel>

      {confirming && (
        <Panel
          role="alertdialog"
          aria-labelledby="confirmar-titulo"
          aria-describedby="confirmar-texto"
          className="mt-5 border-red-400/50 p-6"
          onKeyDown={(event) => event.key === 'Escape' && !busy && close()}
        >
          <h3 id="confirmar-titulo" ref={confirmRef} tabIndex={-1} className="flex items-center gap-2 text-xl font-semibold outline-none">
            <TriangleAlert aria-hidden="true" size={20} className="text-red-300" />
            {confirming.kind === 'import' ? '¿Sustituir tu progreso por la copia?' : '¿Borrar todo tu progreso?'}
          </h3>
          <p id="confirmar-texto" className="mt-2 max-w-2xl leading-relaxed text-steel/85">
            {confirming.kind === 'import'
              ? `La copia tiene ${describe(confirming.data)}. Sustituirá lo que hay ahora en este navegador.`
              : 'Se borrarán tus resultados, marcas, puntuaciones de trivia e insignias de este navegador. No se puede deshacer: si quieres conservarlos, exporta antes una copia.'}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:gap-4">
            <Button onClick={confirm} disabled={busy} className={confirming.kind === 'delete' ? 'border-red-400/60 bg-red-700 hover:bg-red-800' : ''}>
              {confirming.kind === 'import' ? 'Importar y sustituir' : 'Sí, borrar todo'}
            </Button>
            <Button variant="outline" onClick={close} disabled={busy}>Cancelar</Button>
          </div>
        </Panel>
      )}
    </>
  )
}
