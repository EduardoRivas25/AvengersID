import { useState } from 'react'
import { useNavigate } from 'react-router'
import { getCharacter } from '../../data/characters/index.js'
import { reportEvent } from '../../services/achievements/index.js'
import { storage } from '../../services/storage/index.js'
import { recalculate } from '../../utils/minigameProfile.js'
import Button from '../ui/Button.jsx'
import ProfileChanges from './ProfileChanges.jsx'

function Outcome({ label, result }) {
  const { name, image } = getCharacter(result.characterId)
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-void/60 p-3">
      <img src={image} alt="" width="72" height="96" className="h-24 w-18 rounded-lg object-cover" />
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="text-lg font-semibold">{name}</p>
        <p className="text-doom-200 tabular-nums">{result.compatibility}% de compatibilidad</p>
      </div>
    </div>
  )
}

// Enseña cómo quedaría el último resultado con las marcas de los minijuegos y permite guardarlo.
// El resultado anterior no se modifica: el nuevo se añade al historial.
export default function ProfilePanel({ results, records }) {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const last = results[0]

  if (!last) {
    return (
      <>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-steel/85">
          Tus marcas se suman al perfil que sale del test. Hazlo cuando quieras: las partidas que juegues antes también cuentan.
        </p>
        <Button to="/descubre" className="mt-7">Hacer el test</Button>
      </>
    )
  }

  // La fecha no influye en el cálculo; la de verdad se pone al guardar.
  const preview = recalculate(last, records, 0)
  if (!preview) {
    return (
      <>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-steel/85">
          {last.minigames
            ? 'Tu último resultado ya incluye todas tus marcas. Si mejoras alguna, podrás actualizarlo aquí.'
            : 'Juega a cualquiera de los cinco y aquí verás cómo cambia tu perfil, rasgo a rasgo.'}
        </p>
        {last.minigames && <ProfileChanges result={last} className="mt-9" />}
        <Button to="/descubre" state={{ resultId: last.id }} variant="outline" className="mt-9">Ver mi resultado</Button>
      </>
    )
  }

  const save = async () => {
    setSaving(true)
    const updated = recalculate(last, records, Date.now())
    await storage.update('results', (stored) => [updated, ...stored])
    await reportEvent('test')
    navigate('/descubre', { state: { resultId: updated.id } })
  }

  return (
    <>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-steel/85">
        Cada rasgo se acerca a la marca de los juegos que lo miden. Con todos jugados, los minijuegos pesan un 25 % y el
        test, un 75 %. Lo que no has jugado no cambia nada.
      </p>
      <div className="mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
        <Outcome label="Tu último resultado" result={last} />
        <Outcome label="Con tus marcas de ahora" result={preview} />
      </div>
      <h3 className="mt-10 text-xl font-semibold">Del test a tu perfil con minijuegos</h3>
      <ProfileChanges result={preview} className="mt-6" />
      <div className="mt-10 flex flex-col items-start gap-4">
        <Button onClick={save} disabled={saving}>Guardar mi nuevo resultado</Button>
        <p className="text-sm text-muted">El resultado anterior se conserva en tu historial.</p>
      </div>
    </>
  )
}
