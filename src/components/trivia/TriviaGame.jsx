import { useTrivia } from '../../hooks/useTrivia.js'
import SpoilerGate from './SpoilerGate.jsx'
import TriviaQuestion from './TriviaQuestion.jsx'
import TriviaSetup from './TriviaSetup.jsx'
import TriviaSummary from './TriviaSummary.jsx'

const MOVIE_IMAGE = '/images/ciudad.webp'

// Una categoría de principio a fin. Dale una `key` por categoría para empezar de cero al cambiar.
export default function TriviaGame({ category }) {
  const game = useTrivia(category)
  const image = category.image ?? MOVIE_IMAGE
  // Los retratos de personaje se ven enteros en pantallas anchas.
  const imageClassName = category.image ? 'object-top lg:object-contain lg:object-right' : ''

  if (game.phase === 'spoilers') {
    return <SpoilerGate category={category} image={image} imageClassName={imageClassName} onAccept={game.acceptSpoilers} />
  }
  if (game.phase === 'playing') {
    return <TriviaQuestion category={category} image={image} game={game} onAnswer={game.answer} onNext={game.next} onLeave={game.leave} />
  }
  if (game.phase === 'summary') {
    return <TriviaSummary category={category} image={image} game={game} onRestart={game.start} onLeave={game.leave} />
  }
  return (
    <TriviaSetup
      category={category}
      image={image}
      imageClassName={imageClassName}
      level={game.level}
      records={game.records}
      onLevel={game.chooseLevel}
      onStart={game.start}
    />
  )
}
