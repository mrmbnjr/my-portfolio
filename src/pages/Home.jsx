import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import PortraitCanvas from '../components/PortraitCanvas.jsx'
import About from './About.jsx'
import Contact from './Contact.jsx'
import Project from './Project.jsx'

// x and y place each object (positive x moves it left). `exit` is the side a
// planet leaves toward: 1 is right, -1 is left.
const SCENES = [
  { id: 'top', theme: 'portrait', x: 0, y: -0.08, size: 1.16, exit: 0 },
  { id: 'about', theme: 'earth', x: -0.13, y: -0.05, size: 1.5, exit: 1 },
  { id: 'projects', theme: 'saturn', x: 0.1, y: 0, size: 1.1, exit: -1 },
  { id: 'contact', theme: 'jupiter', x: 0.13, y: 0.04, size: 1.2, exit: 0 },
]

// Screens of scrolling between scenes. Raise it for slower travel.
const SCREENS_PER_LEG = 2
const TRACK_LENGTH = (SCENES.length - 1) * SCREENS_PER_LEG

const SECTIONS = [
  {
    id: 'about',
    alignment: 'justify-start',
    Component: About,
    sceneIndex: 1,
  },
  {
    id: 'projects',
    alignment: 'justify-end',
    Component: Project,
    sceneIndex: 2,
  },
  {
    id: 'contact',
    alignment: 'justify-end',
    Component: Contact,
    sceneIndex: 3,
  },
]

// How visible a section is at a given scroll progress, from 0 to 1.
function getSectionVisibility(value, sceneIndex, reduceMotion) {
  const position = value * TRACK_LENGTH

  if (reduceMotion) {
    // Match the canvas, which shows the nearest scene.
    return Math.round(position / SCREENS_PER_LEG) === sceneIndex ? 1 : 0
  }

  // Fully visible near the scene, then fades out.
  const distance = Math.abs(position - sceneIndex * SCREENS_PER_LEG)
  return Math.min(1, Math.max(0, (0.7 - distance) / 0.4))
}

function ContentLayer({
  section,
  sectionIndex,
  progress,
  activeIndex,
  reduceMotion,
}) {
  const SectionContent = section.Component

  const opacity = useTransform(progress, (value) =>
    getSectionVisibility(value, section.sceneIndex, reduceMotion),
  )

  const pointerEvents = useTransform(opacity, (value) =>
    value > 0.5 ? 'auto' : 'none',
  )

  const isActive = activeIndex === sectionIndex

  return (
    <motion.section
      aria-hidden={!isActive}
      aria-labelledby={`${section.id}-title`}
      className={`absolute inset-0 flex items-center px-6 ${section.alignment} max-[600px]:items-end max-[600px]:justify-center max-[600px]:pb-24`}
      inert={!isActive}
      style={{ opacity, pointerEvents }}
    >
      <SectionContent />
    </motion.section>
  )
}

function Home() {
  const trackRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(-1)

  const reduceMotion = useReducedMotion() ?? false

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  const smoothedProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 28,
    restDelta: 0.0005,
  })

  const progress = reduceMotion
    ? scrollYProgress
    : smoothedProgress

  const cueOpacity = useTransform(progress, (value) => {
    if (reduceMotion) return value === 0 ? 1 : 0
    return Math.max(0, 1 - value / 0.12)
  })

  useMotionValueEvent(progress, 'change', (value) => {
    setActiveIndex(
      SECTIONS.findIndex(
        (section) =>
          getSectionVisibility(value, section.sceneIndex, reduceMotion) > 0.5,
      ),
    )
  })

  return (
    <main id="top">
      <h1 className="sr-only">Portfolio</h1>

      <div
        ref={trackRef}
        className="relative"
        style={{ height: `${(TRACK_LENGTH + 1) * 100}svh` }}
      >
        {SCENES.slice(1).map((scene, index) => (
          <span
            key={scene.id}
            id={scene.id}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 h-px w-px"
            style={{ top: `${(index + 1) * SCREENS_PER_LEG * 100}svh` }}
          />
        ))}

        <div className="sticky top-0 z-[1] h-svh overflow-hidden">
          <PortraitCanvas
            progress={progress}
            reduceMotion={reduceMotion}
            scenes={SCENES}
            screensPerLeg={SCREENS_PER_LEG}
          />

          {SECTIONS.map((section, sectionIndex) => (
            <ContentLayer
              key={section.id}
              section={section}
              sectionIndex={sectionIndex}
              progress={progress}
              activeIndex={activeIndex}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>
      </div>

      <motion.p
        aria-hidden="true"
        className="pointer-events-none fixed bottom-10 left-8 z-10 hidden font-mono text-[0.65rem] tracking-[0.2em] text-muted sm:block"
        style={{ opacity: cueOpacity }}
      >
        SCROLL TO EXPLORE
      </motion.p>
    </main>
  )
}

export default Home