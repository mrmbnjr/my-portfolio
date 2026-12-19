const dockClassName = [
  'fixed bottom-8 left-1/2 z-50 grid h-[clamp(3.5rem,4.4vw,4rem)] w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 grid-rows-[minmax(0,1fr)]',
  'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_0.375rem_clamp(4rem,4.75vw,4.5rem)_0.375rem_minmax(0,1fr)_minmax(0,1fr)] items-center rounded-full border border-[rgb(161_166_173_/_0.32)]',
  'bg-[linear-gradient(110deg,rgba(20,22,25,0.97),rgba(17,19,22,0.94))] px-[clamp(0.5rem,2vw,1.5rem)] shadow-[0_24px_70px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(243,244,245,0.035)] backdrop-blur-[18px]',
  'max-[600px]:bottom-6 max-[600px]:h-[3.75rem] max-[600px]:w-[min(24rem,calc(100vw-2rem))]',
  'max-[600px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_0.3rem_clamp(4rem,17vw,4.5rem)_0.3rem_minmax(0,1fr)_minmax(0,1fr)] max-[600px]:px-2',
].join(' ')

const linkClassName =
  'grid aspect-square w-[clamp(2.25rem,3.5vw,2.75rem)] place-items-center justify-self-center rounded-full text-muted transition-all duration-200 hover:scale-105 hover:bg-bright/5 hover:text-bright hover:shadow-[0_0_16px_rgba(221,225,229,0.12)] focus-visible:bg-bright/5 focus-visible:text-bright focus-visible:shadow-[0_0_16px_rgba(221,225,229,0.12)] motion-reduce:transition-none motion-reduce:hover:scale-100 max-[600px]:w-[1.875rem]'

const iconClassName =
  'size-[clamp(1.25rem,2vw,1.75rem)] overflow-visible max-[600px]:size-[1.375rem]'

const separatorClassName =
  'size-1.5 justify-self-center rounded-full bg-[#707780] shadow-[0_0_12px_rgba(221,225,229,0.14)] max-[600px]:size-1'

const coreClassName =
  'group relative isolate grid aspect-square w-full place-items-center justify-self-center overflow-visible rounded-full border border-[rgb(161_166_173_/_0.48)] bg-[radial-gradient(circle,rgb(28_31_35_/_0.99)_0_54%,rgb(18_20_23_/_0.96)_74%)] shadow-[0_0_0_4px_rgba(11,12,14,0.34),0_0_0_5px_rgba(161,166,173,0.17),0_0_24px_rgba(0,0,0,0.4),inset_0_0_20px_rgba(0,0,0,0.42)] transition duration-300 ease-out hover:border-accent/60 hover:shadow-[0_0_0_4px_rgba(11,12,14,0.34),0_0_0_5px_rgba(221,225,229,0.24),0_0_30px_rgba(221,225,229,0.12),inset_0_0_20px_rgba(0,0,0,0.42)] motion-reduce:transition-none'

// ---- Centering helpers ------------------------------------------------------
// Set to true to draw a red crosshair at the core's exact center and a cyan box
// around the emblem image. Turn it off when you're done.
const DEBUG_CENTER = false

// Where the emblem's true center sits inside ai-mark.png, in % of the image.
// 50 / 50 = perfectly centered. If the artwork is a little off inside the PNG,
// nudge these (or re-export the PNG with equal padding on all sides).
const CX = 48.5
const CY = 53.8

// ---- Emblem "ungroup" animation (concentric rings) -------------------------
// The same image is rendered three times, each masked to one ring:
//   core  -> stays in place and swells slightly
//   mid   -> turns clockwise while expanding
//   outer -> turns counter-clockwise while expanding further
// Mask percentages are radii (50% = half the image width). Tweak 24 / 48 so the
// cuts fall between the emblem's layers. Tailwind needs the full class strings
// written out, so keep them literal.
const ringMask = (stops) =>
  `radial-gradient(ellipse 50% 50% at ${CX}% ${CY}%, ${stops})`

const rings = [
  {
    key: 'core',
    mask: ringMask('#000 0 24%, transparent 24.5%'),
    hover: 'group-hover:[transform:scale(1.08)]',
    delay: '0ms',
  },
  {
    key: 'mid',
    mask: ringMask('transparent 0 24%, #000 24.5% 48%, transparent 48.5%'),
    hover: 'group-hover:[transform:rotate(45deg)_scale(1.18)]',
    delay: '60ms',
  },
  {
    key: 'outer',
    mask: ringMask('transparent 0 48%, #000 48.5%'),
    hover: 'group-hover:[transform:rotate(-45deg)_scale(1.36)]',
    delay: '120ms',
  },
]

function Navbar() {
  return (
    <nav aria-label="Main" className={dockClassName}>
      <a
        href="#top"
        aria-label="Home"
        title="Home"
        className={linkClassName}
      >
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" className={iconClassName}>
          <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1V10Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
      <a
        href="#about"
        aria-label="About"
        title="About"
        className={linkClassName}
      >
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" className={iconClassName}>
          <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5 20a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </a>
      <span className={separatorClassName} aria-hidden="true" />
      <div className={coreClassName} aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-bright/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none" />
        <span className="absolute inset-[12%] rounded-full border border-[rgb(161_166_173_/_0.18)] bg-[linear-gradient(to_right,rgb(161_166_173_/_0.14)_1px,transparent_1px),linear-gradient(to_bottom,rgb(161_166_173_/_0.14)_1px,transparent_1px)] [background-position:center] [background-size:15px_15px] [mask-image:radial-gradient(circle,#000_45%,transparent_78%)] max-[600px]:[background-size:11px_11px]" />
        <span className="absolute -inset-[10%] animate-[spin_36s_linear_infinite] rounded-full border border-[rgb(161_166_173_/_0.34)] border-x-transparent motion-reduce:animate-none" />
        <span className="absolute inset-[4%] animate-[spin_48s_linear_infinite] rounded-full border border-[rgb(161_166_173_/_0.2)] border-y-transparent [animation-direction:reverse] motion-reduce:animate-none" />

        {/* Emblem: three masked rings of the same image that unlock on hover */}
        <span
          className={`relative z-10 size-[clamp(2.43rem,2.835vw,2.7rem)] drop-shadow-[0_0_8px_rgba(221,225,229,0.18)] transition-[filter] duration-300 ease-out group-hover:brightness-125 motion-reduce:transition-none max-[600px]:size-[clamp(2.295rem,9.72vw,2.565rem)] ${
            DEBUG_CENTER ? 'ring-1 ring-cyan-400' : ''
          }`}
        >
          {rings.map(({ key, mask, hover, delay }) => (
            <img
              key={key}
              src="/ai-mark.png"
              alt=""
              style={{
                maskImage: mask,
                WebkitMaskImage: mask,
                transformOrigin: `${CX}% ${CY}%`,
                transitionDelay: delay,
              }}
              className={`absolute inset-0 size-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${hover} motion-reduce:transition-none motion-reduce:group-hover:transform-none`}
            />
          ))}
        </span>

        {DEBUG_CENTER && (
          <span className="pointer-events-none absolute inset-0 z-20">
            <span className="absolute left-1/2 top-0 h-full w-px bg-red-500" />
            <span className="absolute left-0 top-1/2 h-px w-full bg-red-500" />
          </span>
        )}

        <span className="absolute left-1/2 top-[-12%] z-[2] size-1.5 -translate-x-1/2 rounded-full border border-[#c5c9ce] bg-bright shadow-[0_0_10px_rgba(243,244,245,0.3)]" />
        <span className="absolute bottom-[-12%] left-1/2 z-[2] size-1.5 -translate-x-1/2 rounded-full border border-[#c5c9ce] bg-bright opacity-65 shadow-[0_0_10px_rgba(243,244,245,0.3)]" />
      </div>
      <span className={separatorClassName} aria-hidden="true" />
      <a
        href="#projects"
        aria-label="Projects"
        title="Projects"
        className={linkClassName}
      >
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" className={iconClassName}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.6" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.6" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.6" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </a>
      <a
        href="#contact"
        aria-label="Contact"
        title="Contact"
        className={linkClassName}
      >
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" className={iconClassName}>
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
          <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </nav>
  )
}

export default Navbar