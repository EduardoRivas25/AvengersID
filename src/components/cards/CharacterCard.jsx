import { ATTRIBUTE_NAMES } from '../../data/attributes.js'
import { getCharacter } from '../../data/characters/index.js'
import { LEGAL } from '../../data/legal.js'
import { resultTitle } from '../../utils/resultTitle.js'

// Todas las medidas van en píxeles reales del PNG: no dependen de la pantalla ni del tamaño
// de letra del navegador. Se evitan filtros, máscaras y texto recortado, que Safari no exporta bien.
const LAYOUTS = {
  historia: { image: 'top-[-40px] left-0 w-[1080px]', name: 132, quote: 'text-[42px]', gap: 'gap-[44px]', aside: false },
  vertical: { image: 'top-[-50px] left-[270px] w-[810px]', name: 112, quote: 'text-[36px]', gap: 'gap-[32px]', aside: true },
  cuadrada: { image: 'top-[-20px] left-[400px] w-[680px]', name: 104, quote: 'text-[32px]', gap: 'gap-[24px]', aside: true },
}

const INNER_WIDTH = 936
const LETTER_WIDTH = 0.66 // Ancho medio de una letra del titular respecto a su tamaño.

function Stats({ result, aside }) {
  return (
    <div className={aside ? '' : 'flex items-center gap-[56px]'}>
      <p className="shrink-0">
        <span className="block font-tech text-[128px] leading-none font-bold text-doom-400">{result.compatibility}%</span>
        <span className="mt-[12px] block text-[30px] leading-none text-steel">de compatibilidad</span>
      </p>
      <ul className={aside ? 'mt-[36px]' : 'border-l-[3px] border-doom-600 pl-[56px]'}>
        {result.topAttributes.map((id) => (
          <li key={id} className="text-[36px] leading-[50px] font-semibold text-white">{ATTRIBUTE_NAMES[id]}</li>
        ))}
      </ul>
    </div>
  )
}

export default function CharacterCard({ ref, result, format }) {
  const character = getCharacter(result.characterId)
  const layout = LAYOUTS[format.id]
  const nameSize = Math.min(layout.name, Math.floor(INNER_WIDTH / (character.name.length * LETTER_WIDTH)))

  return (
    <article
      ref={ref}
      style={{ width: format.width, height: format.height }}
      className="relative flex flex-col justify-between overflow-hidden bg-void p-[72px] text-steel"
    >
      <div className={`absolute aspect-3/4 ${layout.image}`}>
        <img src={character.image} alt="" className="size-full max-w-none" />
        {layout.aside && <div className="absolute inset-y-0 left-0 w-3/5 bg-linear-to-r from-void to-transparent" />}
        <div className="absolute inset-x-0 top-0 h-[260px] bg-linear-to-b from-void from-20% to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-void from-15% to-transparent" />
      </div>

      <div className="relative">
        <p className="flex items-center gap-[20px] font-tech text-[28px] leading-none font-bold">
          <img src="/favicon.svg" alt="" className="size-[60px] max-w-none" />
          Avengers: Who Are You?
        </p>
        {layout.aside && <div className="mt-[56px]"><Stats result={result} aside /></div>}
      </div>

      <div className={`relative flex flex-col ${layout.gap}`}>
        <div>
          <p className="text-[38px] leading-[48px] wrap-anywhere text-steel">
            {result.alias ? `${result.alias}, tu personaje es` : 'Tu personaje es'}
          </p>
          <p className="display mt-[8px] whitespace-nowrap text-white" style={{ fontSize: nameSize }}>{character.name}</p>
          <p className="mt-[14px] text-[44px] leading-[54px] font-semibold text-doom-200">
            {resultTitle(character, result.topAttributes)}
          </p>
        </div>
        {!layout.aside && <Stats result={result} />}
        <p className={`border-l-[5px] border-doom-400 pl-[32px] leading-[1.35] font-medium text-balance text-white ${layout.quote}`}>
          {character.quote}
        </p>
        <div className="flex items-end justify-between gap-[24px] border-t-[2px] border-line pt-[24px] text-[21px] leading-[30px] whitespace-nowrap text-muted">
          <p>{LEGAL.cardLine}</p>
          <p className="font-tech text-steel uppercase">{result.id}</p>
        </div>
      </div>
    </article>
  )
}
