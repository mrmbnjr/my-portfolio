import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/portrait.jpg'

const ASSEMBLY_DURATION = 1600
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
const STAR_COUNT = 450
// How many times farther away a planet starts before it approaches.
const APPROACH_DISTANCE = 14
// Camera distance used for perspective inside a single object.
const OBJECT_DEPTH = 3

const COLORS = ['#4d6597', '#7492cd', '#a5beef', '#d3e4ff', '#f8fbff']

const PLANET_COLORS = {
  earth: ['#061b3a', '#0d4d80', '#45a7c0', '#4e9760', '#f3f3db'],
  saturn: ['#704d3c', '#a77b50', '#e8d2a7', '#8d654c', '#f7e6bc'],
  jupiter: ['#754431', '#e7c99b', '#bf7950', '#9b5639', '#c96b4a'],
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

const lerp = (a, b, t) => a + (b - a) * t

function smoothstep(start, end, value) {
  const t = clamp((value - start) / (end - start), 0, 1)
  return t * t * (3 - 2 * t)
}

function isInsideContinent(longitude, latitude, centerLongitude, centerLatitude, width, height) {
  const longitudeOffset = Math.atan2(
    Math.sin(longitude - centerLongitude),
    Math.cos(longitude - centerLongitude),
  )

  return (
    (longitudeOffset / width) ** 2 +
      ((latitude - centerLatitude) / height) ** 2 <
    1
  )
}

function calculateParticleTone(particle, theme) {
  const longitude = Math.atan2(particle.sphereZ, particle.sphereX)
  const latitude = Math.asin(clamp(particle.sphereY / 0.39, -1, 1))

  if (theme === 'earth') {
    const isLand = [
      [-1.7, 0.55, 0.52, 0.34],
      [-1.1, -0.35, 0.22, 0.52],
      [0.55, -0.18, 0.3, 0.55],
      [1.02, 0.55, 0.88, 0.36],
      [2.35, -0.48, 0.25, 0.18],
    ].some(([centerLongitude, centerLatitude, width, height]) =>
      isInsideContinent(longitude, latitude, centerLongitude, centerLatitude, width, height),
    )

    if (isLand) return latitude < -0.35 ? 3 : 4
    if (Math.sin(longitude * 8 + latitude * 14 + particle.seed) > 0.86) return 4

    return particle.sphereZ > 0.05 ? 2 : 0
  }

  if (theme === 'saturn') {
    if (particle.isSaturnRing) return particle.ringRadius > 0.62 ? 4 : 1

    const bands = Math.sin(latitude * 24 + particle.seed * 0.12)
    return bands > 0.55 ? 2 : bands < -0.55 ? 0 : 3
  }

  if (theme === 'jupiter') {
    if (isInsideContinent(longitude, latitude, 0.55, -0.22, 0.34, 0.15)) return 4

    const bands = Math.sin(latitude * 30 + Math.sin(longitude * 1.5) * 1.8)
    return bands > 0.6 ? 1 : bands < -0.6 ? 3 : 2
  }

  return particle.tone
}

function getParticleTone(particle, theme) {
  if (theme === 'earth') return particle.earthTone
  if (theme === 'saturn') return particle.saturnTone
  if (theme === 'jupiter') return particle.jupiterTone
  return particle.tone
}

/* ----------------------------------
   TIMELINE
---------------------------------- */

// Returns what to draw at a scroll position. Between two scenes the current one
// leaves while the next approaches from far away, so planets never break apart.
function getObjects(position, scenes, screensPerLeg, reduceMotion) {
  const resting = (scene) => ({
    scene,
    size: scene.size,
    alpha: 1,
    offset: 1,
    slide: 0,
    dissolve: 0,
  })
  const leg = position / screensPerLeg

  if (reduceMotion) return [resting(scenes[Math.round(leg)])]

  const index = Math.min(Math.floor(leg), scenes.length - 2)
  const t = clamp(leg - index, 0, 1)
  const current = scenes[index]
  const next = scenes[index + 1]
  const leave = smoothstep(0.15, 0.65, t)
  const arrive = smoothstep(0.4, 0.95, t)
  const isPortrait = current.theme === 'portrait'

  return [
    {
      ...resting(current),
      // Planets glide past; the portrait dissolves into the stars instead.
      size: current.size * (isPortrait ? 1 : 1 + leave * 0.6),
      alpha: 1 - leave,
      slide: current.exit * leave * 0.65,
      dissolve: isPortrait ? leave : 0,
    },
    {
      ...resting(next),
      size: next.size / lerp(APPROACH_DISTANCE, 1, arrive),
      alpha: smoothstep(0, 0.35, arrive),
      offset: arrive,
    },
  ].filter((object) => object.alpha > 0.01)
}

/* ----------------------------------
   PARTICLE SHAPES
---------------------------------- */

function getParticlePosition(particle, theme, time) {
  if (theme === 'portrait') return [particle.x, particle.y, particle.z]

  const angle = time * (theme === 'saturn' ? 0.12 : 0.18)
  const isRing = theme === 'saturn' && particle.isSaturnRing
  const pointX = isRing ? particle.ringX : particle.sphereX
  const pointY = isRing ? particle.ringY : particle.sphereY
  const pointZ = isRing ? particle.ringZ : particle.sphereZ

  return [
    pointX * Math.cos(angle) - pointZ * Math.sin(angle),
    pointY,
    pointX * Math.sin(angle) + pointZ * Math.cos(angle),
  ]
}

/* ----------------------------------
   STARS
---------------------------------- */

function createStars() {
  return Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random() * 2 - 1,
    y: Math.random() * 2 - 1,
    depth: Math.random(),
    radius: 0.5 + Math.random() * 0.8,
  }))
}

// Scrolling moves the camera forward: stars spread outward and grow.
function drawStars(context, stars, travel, width, height) {
  context.fillStyle = '#d3e4ff'

  for (const star of stars) {
    const depth = 0.12 + ((((star.depth - travel) % 1) + 1) % 1) * 0.88
    const x = width / 2 + (star.x * width * 0.5) / depth
    const y = height / 2 + (star.y * height * 0.5) / depth

    if (x < 0 || x > width || y < 0 || y > height) continue

    // Fade in far away and out up close, so recycled stars never pop.
    context.globalAlpha =
      0.7 * smoothstep(0, 0.3, 1 - depth) * smoothstep(0.12, 0.3, depth) + 0.08
    context.beginPath()
    context.arc(x, y, Math.min(star.radius / Math.sqrt(depth), 2.2), 0, Math.PI * 2)
    context.fill()
  }

  context.globalAlpha = 1
}

/* ----------------------------------
   IMAGE SAMPLING
---------------------------------- */

async function samplePortrait(src, cols) {
  const image = new Image()
  image.src = src
  await image.decode()

  const rows = Math.round(cols * (image.height / image.width))
  const aspect = rows / cols

  const sampleCanvas = document.createElement('canvas')
  sampleCanvas.width = cols
  sampleCanvas.height = rows

  const context = sampleCanvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Portrait sampling canvas unavailable')

  context.drawImage(image, 0, 0, cols, rows)
  const { data } = context.getImageData(0, 0, cols, rows)

  const pixelCount = cols * rows
  const background = new Uint8Array(pixelCount)
  const queue = new Int32Array(pixelCount)

  // Identify bright, neutral background pixels.
  const isBackgroundCandidate = (index) => {
    const offset = index * 4
    const red = data[offset]
    const green = data[offset + 1]
    const blue = data[offset + 2]

    if (data[offset + 3] < 20) return true

    const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255
    const chroma = Math.max(red, green, blue) - Math.min(red, green, blue)

    return luminance > 0.78 && chroma < 48
  }

  let queueEnd = 0

  const addBackgroundPixel = (index) => {
    if (background[index] || !isBackgroundCandidate(index)) return

    background[index] = 1
    queue[queueEnd++] = index
  }

  // Add image edges to the flood-fill queue.
  for (let col = 0; col < cols; col += 1) {
    addBackgroundPixel(col)
    addBackgroundPixel((rows - 1) * cols + col)
  }

  for (let row = 0; row < rows; row += 1) {
    addBackgroundPixel(row * cols)
    addBackgroundPixel(row * cols + cols - 1)
  }

  // Remove connected background pixels.
  for (let queueIndex = 0; queueIndex < queueEnd; queueIndex += 1) {
    const index = queue[queueIndex]
    const row = Math.floor(index / cols)
    const col = index - row * cols

    if (col > 0) addBackgroundPixel(index - 1)
    if (col < cols - 1) addBackgroundPixel(index + 1)
    if (row > 0) addBackgroundPixel(index - cols)
    if (row < rows - 1) addBackgroundPixel(index + cols)
  }

  const particles = []

  // Convert the remaining image pixels into particles.
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const pixel = row * cols + col
      if (background[pixel]) continue

      const offset = pixel * 4
      const luminance =
        (0.2126 * data[offset] +
          0.7152 * data[offset + 1] +
          0.0722 * data[offset + 2]) / 255

      const hash = Math.sin((col + 1) * 127.1 + (row + 1) * 311.7) * 43758.5453
      const noise = hash - Math.floor(hash)

      const secondHash = Math.sin((col + 1) * 269.5 + (row + 1) * 183.3) * 24634.6345
      const secondNoise = secondHash - Math.floor(secondHash)

      particles.push({
        x: (col + 0.5 + (noise - 0.5) * 0.5) / cols - 0.5,
        y: (row + 0.5 + (secondNoise - 0.5) * 0.5) / cols - aspect / 2,
        // Subtle artificial depth: highlights sit nearer the camera.
        z: (0.5 - luminance) * 0.12,
        size: clamp(0.3 + luminance * 0.48 + noise * 0.16, 0.28, 0.95),
        tone: Math.min(COLORS.length - 1, Math.floor(luminance * 5)),
        seed: noise * Math.PI * 2,
        scatterX: (noise - 0.5) * 2.8,
        scatterY: (secondNoise - 0.5) * 2,
        startX: (Math.random() - 0.5) * 1.8,
        startY: (Math.random() - 0.5) * aspect * 1.8,
        sphereX: 0,
        sphereY: 0,
        sphereZ: 0,
        isSaturnRing: false,
        ringX: 0,
        ringY: 0,
        ringZ: 0,
        ringRadius: 0,
      })
    }
  }

  // Distribute all particles across a Fibonacci sphere.
  const particleCount = particles.length
  const saturnRingParticles = []

  for (let index = 0; index < particleCount; index += 1) {
    const particle = particles[index]
    const vertical = 1 - (index / Math.max(particleCount - 1, 1)) * 2
    const sphereRadius = Math.sqrt(Math.max(0, 1 - vertical * vertical))
    const angle = index * GOLDEN_ANGLE

    particle.sphereX = Math.cos(angle) * sphereRadius * 0.39
    particle.sphereY = vertical * 0.39
    particle.sphereZ = Math.sin(angle) * sphereRadius * 0.39

    if (index % 3 === 0) {
      const ringRadius = 0.43 + clamp((particle.scatterX + 1.4) / 2.8, 0, 1) * 0.27
      const ringAngle = angle + particle.seed

      particle.isSaturnRing = true
      particle.ringRadius = ringRadius
      particle.ringX = Math.cos(ringAngle) * ringRadius
      particle.ringY = Math.sin(ringAngle) * ringRadius * 0.22
      particle.ringZ = Math.sin(ringAngle) * ringRadius * 0.98
      saturnRingParticles.push(particle)
    }

    particle.earthTone = calculateParticleTone(particle, 'earth')
    particle.saturnTone = calculateParticleTone(particle, 'saturn')
    particle.jupiterTone = calculateParticleTone(particle, 'jupiter')
  }

  if (saturnRingParticles.length > 0) {
    const ringCenter = saturnRingParticles.reduce(
      (center, particle) => ({
        x: center.x + particle.ringX,
        y: center.y + particle.ringY,
        z: center.z + particle.ringZ,
      }),
      { x: 0, y: 0, z: 0 },
    )

    for (const particle of saturnRingParticles) {
      particle.ringX -= ringCenter.x / saturnRingParticles.length
      particle.ringY -= ringCenter.y / saturnRingParticles.length
      particle.ringZ -= ringCenter.z / saturnRingParticles.length
    }
  }

  return { particles, cols, aspect }
}

/* ----------------------------------
   CANVAS RENDERER
---------------------------------- */

function PortraitCanvas({ progress, reduceMotion, scenes, screensPerLeg }) {
  const canvasRef = useRef(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')

    if (!canvas || !context) {
      setError(true)
      return undefined
    }

    let particles = null
    const stars = createStars()
    let frameId = 0
    let width = 0
    let height = 0
    let pixelRatio = 1
    let assemblyStartedAt = null
    let cancelled = false

    const draw = (timestamp) => {
      frameId = 0

      if (cancelled || !particles || width === 0 || height === 0) return

      if (assemblyStartedAt === null) assemblyStartedAt = timestamp

      const assemblyProgress = reduceMotion
        ? 1
        : Math.min((timestamp - assemblyStartedAt) / ASSEMBLY_DURATION, 1)
      const assemblyEase = 1 - Math.pow(1 - assemblyProgress, 3)

      const position =
        clamp(progress.get(), 0, 1) * (scenes.length - 1) * screensPerLeg
      const objects = getObjects(position, scenes, screensPerLeg, reduceMotion)

      const scale = Math.min(width * 0.82, (height * 0.72) / particles.aspect)
      const cell = scale / particles.cols
      const time = reduceMotion ? 0 : timestamp * 0.001

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      context.clearRect(0, 0, width, height)
      drawStars(context, stars, reduceMotion ? 0 : position * 0.45, width, height)

      for (const object of objects) {
        const { scene, size, alpha, offset, slide, dissolve } = object
        const colors = PLANET_COLORS[scene.theme] ?? COLORS
        // An approaching planet emerges from the middle of the screen.
        const centerX = width / 2 - scene.x * scale * scene.size * offset + slide * width
        const centerY = height / 2 - scene.y * scale * scene.size * offset

        // Separate particles by color and depth.
        const groups = Array.from({ length: colors.length * 4 }, () => [])

        for (const particle of particles.particles) {
          const [px, py, pz] = getParticlePosition(particle, scene.theme, time)
          const normalizedX = lerp(particle.startX, px, assemblyEase)
          const normalizedY = lerp(particle.startY, py, assemblyEase)
          const normalizedZ = pz * assemblyEase
          const perspective = (size * OBJECT_DEPTH) / (OBJECT_DEPTH + normalizedZ)

          let x = centerX + normalizedX * scale * perspective
          let y = centerY + normalizedY * scale * perspective

          if (dissolve > 0) {
            // Disperse in every direction, so no box-shaped edge forms.
            const travel =
              dissolve * dissolve * Math.abs(particle.scatterY) * Math.max(width, height)
            x += Math.cos(particle.seed) * travel
            y += Math.sin(particle.seed) * travel
          }

          if (x < -cell || x > width + cell || y < -cell || y > height + cell) continue

          const radius = Math.max(cell * particle.size * perspective * 0.5, 0.35)
          // Negative z is nearer the camera, so it is drawn brighter.
          const depth = clamp(0.35 + (0.4 - normalizedZ) * 0.9, 0.22, 1)
          const depthBin = Math.min(3, Math.floor(depth * 4))

          groups[getParticleTone(particle, scene.theme) * 4 + depthBin].push(x, y, radius)
        }

        // Draw particles in batches.
        for (let groupIndex = 0; groupIndex < groups.length; groupIndex += 1) {
          const group = groups[groupIndex]
          if (group.length === 0) continue

          const tone = Math.floor(groupIndex / 4)
          const depthBin = groupIndex % 4

          context.beginPath()

          for (let index = 0; index < group.length; index += 3) {
            const x = group[index]
            const y = group[index + 1]
            const radius = group[index + 2]

            context.moveTo(x + radius, y)
            context.arc(x, y, radius, 0, Math.PI * 2)
          }

          context.fillStyle = colors[tone]
          context.globalAlpha = (0.28 + depthBin * 0.22) * alpha
          context.shadowColor = colors[tone]
          context.shadowBlur = tone > 2 ? 5 : 0
          context.fill()
        }

        context.globalAlpha = 1
        context.shadowBlur = 0
      }

      const hasContinuousAnimation = objects.some(
        (object) => object.scene.theme !== 'portrait',
      )

      if (assemblyProgress < 1 || (hasContinuousAnimation && !reduceMotion)) {
        frameId = window.requestAnimationFrame(draw)
      }
    }

    const requestDraw = () => {
      if (!frameId && !cancelled) frameId = window.requestAnimationFrame(draw)
    }

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75)
      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)
      requestDraw()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()

    const unsubscribe = progress.on('change', requestDraw)

    const cols = window.innerWidth < 640 ? 96 : window.innerWidth < 1024 ? 128 : 160

    samplePortrait(portrait, cols)
      .then((sampled) => {
        if (cancelled) return

        particles = sampled
        requestDraw()
      })
      .catch((samplingError) => {
        if (cancelled) return

        console.error('Unable to create portrait particles:', samplingError)
        setError(true)
      })

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      unsubscribe()
    }
  }, [progress, reduceMotion, scenes, screensPerLeg])

  if (error) {
    return (
      <p
        className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted"
        role="alert"
      >
        The interactive portrait could not be loaded.
      </p>
    )
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Interactive particle portrait. Scroll to explore the portfolio."
      className="absolute inset-0 h-full w-full touch-pan-y"
    />
  )
}

export default PortraitCanvas