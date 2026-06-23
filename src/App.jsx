import { useSmoothScroll } from './lib/useSmoothScroll'
import { SceneProvider } from './three/SceneContext'
import ScrollProgress from './components/ScrollProgress'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import StackBuilder from './components/StackBuilder'
import Drizzle from './components/Drizzle'
import Process from './components/Process'
import FlavorStack from './components/FlavorStack'
import Locations from './components/Locations'
import Footer from './components/Footer'

export default function App() {
  useSmoothScroll()

  return (
    <SceneProvider>
      <ScrollProgress />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <StackBuilder />
        <Drizzle />
        <Process />
        <FlavorStack />
        <Locations />
      </main>
      <Footer />
    </SceneProvider>
  )
}
