// Sonido sintetizado con Web Audio: ni archivos que descargar ni derechos de terceros.
const TONES = {
  jump: [{ type: 'square', from: 260, to: 620, time: 0.13, gain: 0.1 }],
  coin: [
    { type: 'triangle', from: 988, time: 0.07, gain: 0.2 },
    { type: 'triangle', from: 1319, time: 0.2, gain: 0.2, at: 0.06 },
  ],
  stomp: [{ type: 'square', from: 320, to: 90, time: 0.12, gain: 0.16 }, { noise: 1800, time: 0.07, gain: 0.16 }],
  shot: [{ type: 'sawtooth', from: 900, to: 240, time: 0.11, gain: 0.07 }],
  bolt: [{ type: 'sawtooth', from: 420, to: 160, time: 0.16, gain: 0.06 }],
  hurt: [{ type: 'sawtooth', from: 300, to: 70, time: 0.32, gain: 0.18 }, { noise: 900, time: 0.2, gain: 0.2 }],
  bump: [{ type: 'square', from: 150, to: 110, time: 0.08, gain: 0.12 }],
  boom: [{ noise: 700, time: 0.5, gain: 0.42 }, { type: 'sine', from: 130, to: 34, time: 0.45, gain: 0.4 }],
  thunder: [{ noise: 4200, time: 0.28, gain: 0.26 }, { type: 'sawtooth', from: 1500, to: 70, time: 0.3, gain: 0.11 }],
  shield: [{ type: 'sine', from: 320, to: 880, time: 0.3, gain: 0.2 }],
  dash: [{ noise: 2600, time: 0.2, gain: 0.16 }],
  swap: [{ type: 'sine', from: 240, to: 960, time: 0.16, gain: 0.18 }, { type: 'sine', from: 720, to: 300, time: 0.2, gain: 0.1, at: 0.05 }],
  deny: [{ type: 'square', from: 130, time: 0.07, gain: 0.1 }, { type: 'square', from: 110, time: 0.1, gain: 0.1, at: 0.09 }],
  place: [{ type: 'sine', from: 180, to: 420, time: 0.14, gain: 0.22 }],
  ring: [523, 784, 1047].map((from, i) => ({ type: 'triangle', from, time: 0.18, gain: 0.15, at: i * 0.04 })),
  power: [392, 523, 659, 784].map((from, i) => ({ type: 'square', from, time: 0.11, gain: 0.08, at: i * 0.07 })),
  rescue: [659, 784, 988, 1319].map((from, i) => ({ type: 'triangle', from, time: 0.16, gain: 0.16, at: i * 0.07 })),
  warn: [{ type: 'square', from: 440, time: 0.14, gain: 0.07 }, { type: 'square', from: 440, time: 0.14, gain: 0.07, at: 0.24 }],
  win: [523, 659, 784, 1047, 1319].map((from, i) => ({ type: 'triangle', from, time: 0.34, gain: 0.18, at: i * 0.11 })),
  lose: [392, 330, 262, 196].map((from, i) => ({ type: 'sawtooth', from, time: 0.3, gain: 0.09, at: i * 0.15 })),
}

// Bajo y arpegio de cada tema, en semitonos desde la nota base y por corcheas. null es silencio.
const THEMES = {
  azoteas: { tempo: 132, root: 45, bass: [0, null, 0, 12, 0, null, 7, 10, -4, null, -4, 8, -2, null, -2, 10], lead: [12, 15, 19, 15, 24, 19, 15, 19, 8, 12, 15, 12, 10, 14, 17, 22] },
  dimensiones: { tempo: 104, root: 42, bass: [0, null, null, 0, null, null, 7, null, 3, null, null, 3, null, null, -2, null], lead: [12, 19, 24, 27, 24, 19, 15, 19, 15, 22, 27, 31, 27, 22, 17, 22] },
  bastion: { tempo: 112, root: 40, bass: [0, null, 0, null, 0, 0, null, 3, -4, null, -4, null, -2, -2, null, 1], lead: [12, null, 15, 19, null, 15, 12, null, 8, null, 12, 15, 10, null, 14, 17] },
  vuelo: { tempo: 146, root: 43, bass: [0, 0, 12, 0, 0, 12, 0, 12, -4, -4, 8, -4, -2, -2, 10, -2], lead: [24, 19, 15, 24, 19, 15, 27, 19, 20, 15, 12, 20, 22, 17, 14, 22] },
  poderes: { tempo: 138, root: 38, bass: [0, 0, null, 0, 3, null, 0, 0, 0, 0, null, 0, 6, null, 5, 3], lead: [12, null, 12, 15, null, 18, 17, 15, 12, null, 12, 15, 24, null, 18, 17] },
}

const frequency = (note) => 440 * 2 ** ((note - 69) / 12)

export function createSound(theme, muted) {
  const AudioContext = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContext) return { play() {}, setMuted() {}, setPaused() {}, dispose() {} }

  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = muted ? 0 : 0.8
  const limiter = context.createDynamicsCompressor()
  master.connect(limiter).connect(context.destination)

  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1

  function voice({ type, from, to, time, gain, noise: cutoff }, start) {
    const envelope = context.createGain()
    envelope.gain.setValueAtTime(gain, start)
    envelope.gain.exponentialRampToValueAtTime(0.001, start + time)
    envelope.connect(master)
    let source
    if (cutoff) {
      source = context.createBufferSource()
      source.buffer = noise
      source.loop = true
      const filter = context.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(cutoff, start)
      filter.frequency.exponentialRampToValueAtTime(Math.max(60, cutoff / 6), start + time)
      source.connect(filter).connect(envelope)
    } else {
      source = context.createOscillator()
      source.type = type
      source.frequency.setValueAtTime(from, start)
      if (to) source.frequency.exponentialRampToValueAtTime(to, start + time)
      source.connect(envelope)
    }
    source.start(start)
    source.stop(start + time)
  }

  const { tempo, root, bass, lead } = THEMES[theme]
  const beat = 60 / tempo / 2
  let step = 0
  let next = context.currentTime + 0.15
  const schedule = () => {
    // Si el navegador frenó el temporizador, se retoma desde ahora en vez de amontonar notas.
    if (next < context.currentTime) next = context.currentTime + 0.05
    for (; next < context.currentTime + 0.25; next += beat, step += 1) {
      const low = bass[step % 16]
      const high = lead[step % 16]
      if (low !== null) voice({ type: 'sawtooth', from: frequency(root + low), time: beat * 1.1, gain: 0.075 }, next)
      // El arpegio descansa una vuelta de cada cuatro.
      if (high !== null && step % 64 >= 16) voice({ type: 'triangle', from: frequency(root + 12 + high), time: beat * 0.9, gain: 0.045 }, next)
      if (step % 4 === 0) voice({ type: 'sine', from: 130, to: 42, time: 0.13, gain: 0.24 }, next)
      if (step % 2 === 1) voice({ noise: 9000, time: 0.035, gain: 0.03 }, next)
    }
  }
  const timer = setInterval(schedule, 80)

  const lastPlayed = {}
  return {
    play(name) {
      const now = context.currentTime
      if (context.state !== 'running' || now - (lastPlayed[name] ?? -1) < 0.035) return
      lastPlayed[name] = now
      for (const tone of TONES[name]) voice(tone, now + (tone.at ?? 0))
    },
    setMuted(value) {
      master.gain.setTargetAtTime(value ? 0 : 0.8, context.currentTime, 0.02)
    },
    setPaused(value) {
      if (value) context.suspend()
      else context.resume()
    },
    dispose() {
      clearInterval(timer)
      context.close()
    },
  }
}
