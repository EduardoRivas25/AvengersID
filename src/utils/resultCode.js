import { ATTRIBUTES } from '../data/attributes.js'
import { getCharacter } from '../data/characters/index.js'
import { ALIAS_MAX } from './personalityTest.js'

const VERSION = '1'
const IDS = ATTRIBUTES.map(({ id }) => id)

// FNV-1a. Detecta enlaces cortados o retocados a mano; no es una firma de seguridad.
function checksum(text) {
  let hash = 0x811c9dc5
  for (const byte of new TextEncoder().encode(text)) hash = Math.imul(hash ^ byte, 0x01000193)
  return (hash >>> 0).toString(36)
}

function toBase64Url(text) {
  const binary = String.fromCharCode(...new TextEncoder().encode(text))
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

function fromBase64Url(code) {
  const binary = atob(code.replaceAll('-', '+').replaceAll('_', '/'))
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))
}

// Todo lo que necesita la página pública viaja en el propio enlace: no hay servidor.
// El alias va al final porque es el único campo que puede contener el separador.
export function encodeResult({ characterId, compatibility, topAttributes, date, alias }) {
  const traits = topAttributes.map((id) => IDS.indexOf(id)).join('')
  const payload = [VERSION, characterId, compatibility, traits, Date.parse(date).toString(36), alias].join('|')
  return toBase64Url(`${checksum(payload)}|${payload}`)
}

// Devuelve el resultado, o null si el código no es válido.
export function decodeResult(code) {
  if (!/^[\w-]{1,300}$/.test(code ?? '')) return null
  try {
    const text = fromBase64Url(code)
    const payload = text.slice(text.indexOf('|') + 1)
    if (text !== `${checksum(payload)}|${payload}`) return null

    const [version, characterId, percent, traits, id, ...rest] = payload.split('|')
    const alias = rest.join('|')
    const compatibility = Number(percent)
    if (version !== VERSION || !getCharacter(characterId)) return null
    if (!/^\d{1,3}$/.test(percent) || compatibility > 100) return null
    if (!/^[0-7]{3}$/.test(traits) || new Set(traits).size !== 3) return null
    if (!/^[0-9a-z]{8}$/.test(id)) return null // Milisegundos en base 36: de 1972 a 2059.
    if (alias.length > ALIAS_MAX) return null

    return {
      id,
      characterId,
      compatibility,
      topAttributes: [...traits].map((index) => IDS[index]),
      date: new Date(parseInt(id, 36)).toISOString(),
      alias,
    }
  } catch {
    return null
  }
}
