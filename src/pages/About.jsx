function About() {
  return (
    <div className="relative z-10 w-full max-w-sm rounded-xl border border-line/80 bg-ink/80 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.42)] backdrop-blur-md sm:p-8">
      <p className="font-mono text-xs tracking-[0.2em] text-muted">
        01 / PROFILE
      </p>
      <h2
        id="about-title"
        className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        About
      </h2>
      <p className="mt-5 max-w-sm text-base leading-relaxed text-bright/80">
        A short introduction to the person and ideas behind this portfolio.
      </p>
    </div>
  )
}

export default About
