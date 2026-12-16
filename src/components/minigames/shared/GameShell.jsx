import { useGameSettings } from '../../../hooks/useGameSettings.js'
import { useMinigame } from '../../../hooks/useMinigame.js'
import { usePause } from '../../../hooks/usePause.js'
import { validBindings } from '../../../utils/keyBindings.js'
import GameArena from './GameArena.jsx'
import GameIntro from './GameIntro.jsx'
import GameResult from './GameResult.jsx'

// Recorrido común de los minijuegos: portada, partida a pantalla completa y resultado.
export default function GameShell({ game }) {
  const { phase, seed, play, previous, record, start, leave, finish } = useMinigame(game)
  const [paused, setPaused] = usePause(phase === 'playing')
  const [settings, change] = useGameSettings()
  const keys = validBindings(game.controls, settings.keys[game.id])
  const options = { settings, keys, onChange: change, onKeys: (next) => change({ keys: { ...settings.keys, [game.id]: next } }) }
  const restart = () => {
    setPaused(false)
    start()
  }

  if (phase === 'intro') return <GameIntro game={game} record={record} options={options} onStart={start} />
  if (phase === 'result') return <GameResult game={game} play={play} previous={previous} record={record} onStart={start} />
  return (
    <GameArena
      key={seed}
      game={game}
      seed={seed}
      paused={paused}
      options={options}
      onPause={setPaused}
      onRestart={restart}
      onLeave={leave}
      onFinish={(outcome) => finish(outcome, settings.difficulty)}
    />
  )
}
