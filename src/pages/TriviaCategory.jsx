import { useParams } from 'react-router'
import TriviaGame from '../components/trivia/TriviaGame.jsx'
import { getTriviaCategory } from '../data/trivia/index.js'
import NotFound from './NotFound.jsx'

export default function TriviaCategory() {
  const { categoria } = useParams()
  const category = getTriviaCategory(categoria)
  return category ? <TriviaGame key={category.id} category={category} /> : <NotFound />
}
