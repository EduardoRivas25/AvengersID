import { CHARACTERS, getCharacter } from '../../data/characters/index.js'
import { ACHIEVEMENTS } from '../../data/achievements.js'

function Stat({ label, value, detail }) {
  return (
    <li className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-tech text-3xl font-bold text-doom-400 tabular-nums">{value}</p>
      {detail && <p className="mt-1 text-sm text-steel/80">{detail}</p>}
    </li>
  )
}

export default function StatsGrid({ stats }) {
  const favorite = stats.favorite && getCharacter(stats.favorite.id)
  const accuracy = stats.triviaQuestions > 0 ? Math.round((stats.triviaCorrect / stats.triviaQuestions) * 100) : null
  return (
    <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
      <Stat label="Tests guardados" value={stats.results} detail={favorite ? `Más veces: ${favorite.name}` : 'Aún ninguno'} />
      <Stat label="Personajes descubiertos" value={`${stats.characters}/${CHARACTERS.length}`} />
      <Stat label="Minijuegos completados" value={`${stats.minigamesCompleted}/${stats.minigamesTotal}`} detail={`${stats.minigamePlays} partidas`} />
      <Stat label="Mejor marca en minijuegos" value={stats.minigamesCompleted > 0 ? stats.bestMinigameScore : '—'} detail="de 100" />
      <Stat label="Partidas de trivia" value={stats.triviaPlays} detail={`${stats.triviaCategories} categorías`} />
      <Stat
        label="Aciertos en tus mejores partidas"
        value={accuracy === null ? '—' : `${accuracy} %`}
        detail={stats.triviaQuestions > 0 ? `${stats.triviaCorrect} de ${stats.triviaQuestions}` : 'Sin partidas'}
      />
      <Stat label="Plenos en trivia" value={stats.triviaPerfect} detail="Todas las preguntas bien" />
      <Stat label="Insignias" value={`${stats.achievements}/${ACHIEVEMENTS.length}`} />
    </ul>
  )
}
