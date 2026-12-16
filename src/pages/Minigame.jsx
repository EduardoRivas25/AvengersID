import { useParams } from 'react-router'
import GameShell from '../components/minigames/shared/GameShell.jsx'
import { getMinigame } from '../data/minigames/index.js'
import NotFound from './NotFound.jsx'

export default function Minigame() {
  const { juego } = useParams()
  const game = getMinigame(juego)
  return game ? <GameShell key={game.id} game={game} /> : <NotFound />
}
