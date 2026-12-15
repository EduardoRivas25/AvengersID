import assert from 'node:assert/strict'
import test from 'node:test'
import { CHARACTERS } from '../data/characters/index.js'
import { decodeResult, encodeResult } from './resultCode.js'
import { resultTitle } from './resultTitle.js'

const NOW = 1_800_000_000_000
const RESULT = {
  id: NOW.toString(36),
  characterId: 'iron-man',
  compatibility: 87,
  topAttributes: ['creatividad', 'inteligencia', 'adaptabilidad'],
  date: new Date(NOW).toISOString(),
  alias: 'Ada',
}

const toCode = (text) => btoa(text)

test('un resultado sobrevive al viaje de ida y vuelta en el enlace', () => {
  for (const { id } of CHARACTERS) {
    for (const alias of ['', 'Ada', 'Íñigo|Núñez', '<b>&"\'/?#%', '漢字🦸‍♀️']) {
      for (const compatibility of [0, 7, 100]) {
        const result = { ...RESULT, characterId: id, alias, compatibility }
        const code = encodeResult(result)
        assert.match(code, /^[\w-]+$/)
        assert.deepEqual(decodeResult(code), result)
      }
    }
  }
})

test('cambiar, quitar o añadir cualquier carácter invalida el código', () => {
  const code = encodeResult(RESULT)
  for (let i = 0; i < code.length; i += 1) {
    const changed = code.slice(0, i) + (code[i] === 'A' ? 'B' : 'A') + code.slice(i + 1)
    const decoded = decodeResult(changed)
    // Los últimos bits de base64 pueden no usarse: entonces el contenido es idéntico.
    if (decoded) assert.deepEqual(decoded, RESULT)
    assert.equal(decodeResult(code.slice(0, i)), null)
  }
  assert.equal(decodeResult(`${code}AAAA`), null)
})

test('los códigos sin sentido no lanzan errores', () => {
  for (const code of [undefined, null, '', 'x', 'hola-mundo', 'ñ', 'A'.repeat(5000), toCode('|'), toCode('a|b|c')]) {
    assert.equal(decodeResult(code), null)
  }
})

test('se rechazan datos imposibles aunque la suma de control cuadre', () => {
  const invalid = [
    { characterId: 'nadie' },
    { compatibility: 101 },
    { compatibility: -1 },
    { compatibility: 50.5 },
    { topAttributes: ['lealtad', 'lealtad', 'empatia'] },
    { topAttributes: ['lealtad'] },
    { topAttributes: ['lealtad', 'empatia', 'inventado'] },
    { date: 'ayer' },
    { alias: 'a'.repeat(21) },
  ]
  for (const change of invalid) {
    assert.equal(decodeResult(encodeResult({ ...RESULT, ...change })), null, JSON.stringify(change))
  }
})

test('el título depende del rasgo más fuerte', () => {
  const character = { titles: ['Principal', 'Alternativo'], topAttributes: ['lealtad', 'empatia', 'valentia'] }
  assert.equal(resultTitle(character, ['empatia', 'creatividad', 'lealtad']), 'Principal')
  assert.equal(resultTitle(character, ['creatividad', 'empatia', 'lealtad']), 'Alternativo')
})
