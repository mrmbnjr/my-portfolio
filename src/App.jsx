import { useEffect } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import Navbar from './components/Navbar.jsx'
import './App.css'

function Backdrop() {
  const reduceMotion = useReducedMotion()

  // Motion values update the DOM directly, so mouse movement causes no re-renders.
  const pointerX = useMotionValue(window.innerWidth * 0.7)
  const pointerY = useMotionValue(window.innerHeight * 0.35)
  const x = useSpring(pointerX, { stiffness: 120, damping: 24 })
  const y = useSpring(pointerY, { stiffness: 120, damping: 24 })
  const mask = useMotionTemplate`radial-gradient(320px circle at ${x}px ${y}px, #000, transparent)`

  useEffect(() => {
    if (reduceMotion) return

    const handleMove = (event) => {
      pointerX.set(event.clientX)
      pointerY.set(event.clientY)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [reduceMotion, pointerX, pointerY])

  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop__grid" />
      <motion.div
        className="backdrop__glow"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      />
      <span className="backdrop__signal" />
      <span className="backdrop__signal" />
      <span className="backdrop__signal" />
    </div>
  )
}

function App() {
  return (
    <>
      <Backdrop />

      <div className="mx-auto max-w-6xl px-6 pb-[clamp(7rem,8vw,8rem)]">
        <header className="py-6">
          <a href="#top" className="font-semibold text-bright">
            Your Name
          </a>
        </header>

        <main id="top">
          <section className="grid min-h-[80svh] items-center gap-12 py-16 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">
                I build web apps that are fast and easy to use.
              </h1>
              <p className="mt-6 max-w-prose text-lg">
                I&apos;m Your Name, a developer working with React and
                JavaScript. Replace this with one or two sentences about what you
                do.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#projects"
                  className="rounded-[8px] bg-accent px-5 py-3 font-semibold text-ink hover:bg-bright hover:-translate-y-0.5"
                >
                  View projects
                </a>
                <a
                  href="/resume.pdf"
                  download
                  className="rounded-[8px] border border-line bg-panel px-5 py-3 font-semibold text-bright hover:border-accent hover:-translate-y-0.5"
                >
                  Download resume
                </a>
              </div>
            </div>

            <div className="terminal">
              <p className="terminal__title">~/portfolio</p>
              <pre className="terminal__body">
                <span className="terminal__prompt">$ </span>cat stack.txt{'\n'}
                React, Vite, Tailwind CSS, Motion{'\n'}
                <span className="terminal__prompt">$ </span>
                <span className="terminal__cursor" />
              </pre>
            </div>
          </section>

          <section id="about" className="border-t border-line py-24">
            <h2 className="text-3xl font-semibold">About</h2>
            <p className="mt-4 max-w-prose">Your profile and capabilities go here.</p>
          </section>

          <section id="projects" className="border-t border-line py-24">
            <h2 className="text-3xl font-semibold">Projects</h2>
            <p className="mt-4">Your three featured projects go here.</p>
          </section>

          <section id="contact" className="border-t border-line py-24">
            <h2 className="text-3xl font-semibold">Contact</h2>
            <p className="mt-4">Your Formspree form and social links go here.</p>
          </section>
        </main>
      </div>
      <Navbar />
    </>
  )
}

export default App