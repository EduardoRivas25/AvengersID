import ChallengesSection from '../components/home/ChallengesSection.jsx'
import CharacterStrip from '../components/home/CharacterStrip.jsx'
import Hero from '../components/home/Hero.jsx'
import HowItWorks from '../components/home/HowItWorks.jsx'
import ShareSection from '../components/home/ShareSection.jsx'
import TestSection from '../components/home/TestSection.jsx'
import TrailerSection from '../components/home/TrailerSection.jsx'
import TriviaSection from '../components/home/TriviaSection.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Home() {
  usePageTitle()
  return (
    <>
      <Hero />
      <TestSection />
      <TrailerSection />
      <ChallengesSection />
      <TriviaSection />
      <CharacterStrip />
      <HowItWorks />
      <ShareSection />
    </>
  )
}
