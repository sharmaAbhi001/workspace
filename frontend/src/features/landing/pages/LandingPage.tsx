import { useState } from "react"

import { SoundProvider } from "@/shared/sound/SoundProvider"

import { Contact } from "../components/Contact"
import { Faq } from "../components/Faq"
import { Hero } from "../components/Hero"
import { IntroLoader, shouldShowIntro } from "../components/IntroLoader"
import { Navbar } from "../components/Navbar"
import { ProductShowcase } from "../components/ProductShowcase"
import { ScrollStory } from "../components/ScrollStory"
import { useSmoothScroll } from "../components/useSmoothScroll"
import { WhyItMatters } from "../components/WhyItMatters"

export function LandingPage() {
  useSmoothScroll()
  const [intro, setIntro] = useState(shouldShowIntro)

  return (
    <SoundProvider>
    <div className="min-h-svh bg-background">
      {intro ? <IntroLoader onDone={() => setIntro(false)} /> : null}
      <Navbar />
      <main>
        <Hero ready={!intro} />
        <ProductShowcase />
        <ScrollStory />
        <WhyItMatters />
        <Faq />
        <Contact />
      </main>
    </div>
    </SoundProvider>
  )
}
