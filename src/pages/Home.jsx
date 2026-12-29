
import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import PortraitCanvas from '../components/PortraitCanvas.jsx'
import About from './About.jsx'
import Contact from './Contact.jsx'
import Project from './Project.jsx'

const STOPS = [
  { id: 'top', x: 0, y: -0.08, zoom: 1.16, theme: 'portrait' },
  { id: 'about', x: -0.13, y: -0.05, zoom: 1.12, theme: 'earth' },
  { id: 'projects', x: 0, y: 0, zoom: 1.2, theme: 'saturn' },
  { id: 'contact', x: 0.13, y: 0.04, zoom: 1.08, theme: 'jupiter' },
]

const SECTIONS = [
  {
    id: 'about',
    alignment: 'justify-start',
    Component: About,
  },
  {
    id: 'projects',
    alignment: 'justify-end',
    Component: Project,
  },
  {
    id: 'contact',
    alignment: 'justify-end',
    Component: Contact,
  },
]

function ContentLayer({
  section,
  index,
  progress,
  activeIndex,
  reduceMotion,
}) {
  const SectionContent = section.Component
  const step = 1 / (STOPS.length - 1)
  const center = index * step

  const opacity = useTransform(progress, (value) => {
    if (reduceMotion) {
      return Math.round(value * (STOPS.length - 1)) === index ? 1 : 0
    }

    return Math.max(
      0,
      1 - Math.abs(value - center) / (step * 0.48),
    )
  })

  const pointerEvents = useTransform(opacity, (value) =>
    value > 0.5 ? 'auto' : 'none',
  )

  const isActive = activeIndex === index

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
  const [activeIndex, setActiveIndex] = useState(0)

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
    const index = Math.round(value * (STOPS.length - 1))

    setActiveIndex((current) =>
      current === index ? current : index,
    )
  })

  return (
    <main id="top">
      <h1 className="sr-only">Portfolio</h1>

      <div
        ref={trackRef}
        className="relative"
        style={{ height: `${STOPS.length * 100}svh` }}
      >
        {STOPS.slice(1).map((stop, index) => (
          <span
            key={stop.id}
            id={stop.id}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 h-px w-px"
            style={{ top: `${(index + 1) * 100}svh` }}
          />
        ))}

        <div className="sticky top-0 z-[1] h-svh overflow-hidden">
          <PortraitCanvas
            progress={progress}
            reduceMotion={reduceMotion}
            stops={STOPS}
          />

          {SECTIONS.map((section, index) => (
            <ContentLayer
              key={section.id}
              section={section}
              index={index + 1}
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
