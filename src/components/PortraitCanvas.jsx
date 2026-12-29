
import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/portrait.jpg'

const ASSEMBLY_DURATION = 1600
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

const COLORS = [
  '#4d6597',
  '#7492cd',
  '#a5beef',
  '#d3e4ff',
  '#f8fbff',
]

const PLANET_COLORS = {
  earth: ['#061b3a', '#0d4d80', '#45a7c0', '#4e9760', '#f3f3db'],
  saturn: ['#704d3c', '#a77b50', '#e8d2a7', '#8d654c', '#f7e6bc'],
  jupiter: ['#754431', '#e7c99b', '#bf7950', '#9b5639', '#c96b4a'],
}

const clamp = (value, min, max) =>
  Math.min(Math.max(value, min), max)

const lerp = (a, b, t) =>
  a + (b - a) * t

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
      isInsideContinent(
        longitude,
        latitude,
        centerLongitude,
        centerLatitude,
        width,
        height,
      ),
    )

    if (isLand) return latitude < -0.35 ? 3 : 4
    if (Math.sin(longitude * 8 + latitude * 14 + particle.seed) > 0.86) {
      return 4
    }

    return particle.sphereZ > 0.05 ? 2 : 0
  }

  if (theme === 'saturn') {
    if (particle.isSaturnRing) {
      return particle.ringRadius > 0.62 ? 4 : 1
    }

    const bands = Math.sin(latitude * 24 + particle.seed * 0.12)
    return bands > 0.55 ? 2 : bands < -0.55 ? 0 : 3
  }

  if (theme === 'jupiter') {
    if (isInsideContinent(longitude, latitude, 0.55, -0.22, 0.34, 0.15)) {
      return 4
    }

    const bands = Math.sin(
      latitude * 30 + Math.sin(longitude * 1.5) * 1.8,
    )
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

function blendColor(from, to, amount) {
  const start = Number.parseInt(from.slice(1), 16)
  const end = Number.parseInt(to.slice(1), 16)
  const channels = [16, 8, 0].map((shift) => {
    const startChannel = (start >> shift) & 0xff
    const endChannel = (end >> shift) & 0xff
    return Math.round(lerp(startChannel, endChannel, amount))
  })

  return `#${channels
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`
}

function getBlendedColors(fromTheme, toTheme, amount) {
  const fromColors = PLANET_COLORS[fromTheme] ?? COLORS
  const toColors = PLANET_COLORS[toTheme] ?? COLORS

  return fromColors.map((color, index) =>
    blendColor(color, toColors[index] ?? color, amount),
  )
}

/* ----------------------------------
   CAMERA
---------------------------------- */

function getCamera(progress, stops, reduceMotion) {
  const position = clamp(progress, 0, 1) * (stops.length - 1)

  if (reduceMotion) {
    const stop = stops[Math.round(position)]

    return {
      ...stop,
      fromTheme: stop.theme,
      toTheme: stop.theme,
      themeProgress: 0,
    }
  }

  const index = Math.min(
    Math.floor(position),
    stops.length - 2,
  )

  const start = stops[index]
  const end = stops[index + 1]

  const amount = smoothstep(
    0.12,
    0.88,
    position - index,
  )

  return {
    x: lerp(start.x, end.x, amount),
    y: lerp(start.y, end.y, amount),

    zoom: Math.exp(
      lerp(
        Math.log(start.zoom),
        Math.log(end.zoom),
        amount,
      ),
    ),

    fromTheme: start.theme,
    toTheme: end.theme,
    themeProgress: amount,
  }
}

/* ----------------------------------
   PARTICLE SHAPES
---------------------------------- */

function getParticlePosition(particle, theme, time) {
  const {
    x,
    y,
    z,
    seed,
    scatterX,
    scatterY,
    sphereX,
    sphereY,
    sphereZ,
  } = particle

  const radius = Math.sqrt(x * x + y * y)

  switch (theme) {
    case 'orbit': {
      const drift = 0.035 * clamp(radius / 0.8, 0, 1)
      const angle = seed + time * 0.25

      return [
        x - Math.sin(angle) * drift,
        y + Math.cos(angle) * drift,
        z + Math.sin(angle) * 0.025,
      ]
    }

    case 'earth':
    case 'saturn':
    case 'jupiter': {
      const angle = time * (theme === 'saturn' ? 0.12 : 0.18)
      const point = theme === 'saturn' && particle.isSaturnRing
        ? [particle.ringX, particle.ringY, particle.ringZ]
        : [sphereX, sphereY, sphereZ]

      const rotatedX =
        point[0] * Math.cos(angle) -
        point[2] * Math.sin(angle)

      const rotatedZ =
        point[0] * Math.sin(angle) +
        point[2] * Math.cos(angle)

      return [
        rotatedX,
        point[1],
        rotatedZ,
      ]
    }

    case 'tiles': {
      return [
        scatterX,
        scatterY,
        Math.sin(seed + time * 0.2) * 0.025,
      ]
    }

    case 'signal': {
      const ring = 0.28 + Math.abs(scatterY) * 0.52

      const pulse =
        1 + Math.sin(time * 1.5 + seed) * 0.035

      const angle = seed + time * 0.08

      return [
        Math.cos(angle) * ring * 1.35 * pulse,
        Math.sin(angle) * ring * 0.9 * pulse,
        Math.sin(seed + time) * 0.08,
      ]
    }

    case 'portrait':
    default:
      return [x, y, z]
  }
}

/* ----------------------------------
   IMAGE SAMPLING
---------------------------------- */

async function samplePortrait(src, cols) {
  const image = new Image()
  image.src = src

  await image.decode()

  const rows = Math.round(
    cols * (image.height / image.width),
  )

  const aspect = rows / cols

  const sampleCanvas = document.createElement('canvas')
  sampleCanvas.width = cols
  sampleCanvas.height = rows

  const context = sampleCanvas.getContext('2d', {
    willReadFrequently: true,
  })

  if (!context) {
    throw new Error('Portrait sampling canvas unavailable')
  }

  context.drawImage(image, 0, 0, cols, rows)

  const { data } = context.getImageData(
    0,
    0,
    cols,
    rows,
  )

  const pixelCount = cols * rows

  const background = new Uint8Array(pixelCount)
  const queue = new Int32Array(pixelCount)

  // Identify bright, neutral background pixels.
  const isBackgroundCandidate = (index) => {
    const offset = index * 4

    const red = data[offset]
    const green = data[offset + 1]
    const blue = data[offset + 2]
    const alpha = data[offset + 3]

    if (alpha < 20) return true

    const luminance =
      (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255

    const chroma =
      Math.max(red, green, blue) -
      Math.min(red, green, blue)

    return luminance > 0.78 && chroma < 48
  }

  let queueEnd = 0

  const addBackgroundPixel = (index) => {
    if (
      background[index] ||
      !isBackgroundCandidate(index)
    ) {
      return
    }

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
  for (
    let queueIndex = 0;
    queueIndex < queueEnd;
    queueIndex += 1
  ) {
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

      const hash = Math.sin(
        (col + 1) * 127.1 +
        (row + 1) * 311.7,
      ) * 43758.5453

      const noise = hash - Math.floor(hash)

      const secondHash = Math.sin(
        (col + 1) * 269.5 +
        (row + 1) * 183.3,
      ) * 24634.6345

      const secondNoise =
        secondHash - Math.floor(secondHash)

      const x =
        (col + 0.5 + (noise - 0.5) * 0.5) / cols - 0.5

      const y =
        (row + 0.5 + (secondNoise - 0.5) * 0.5) / cols -
        aspect / 2

      particles.push({
        x,
        y,

        // Subtle artificial portrait depth.
        z: (luminance - 0.5) * 0.12,

        size: clamp(
          0.3 + luminance * 0.48 + noise * 0.16,
          0.28,
          0.95,
        ),

        tone: Math.min(
          COLORS.length - 1,
          Math.floor(luminance * 5),
        ),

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

  for (let index = 0; index < particleCount; index += 1) {
    const vertical =
      1 - (index / Math.max(particleCount - 1, 1)) * 2

    const sphereRadius = Math.sqrt(
      Math.max(0, 1 - vertical * vertical),
    )

    const angle = index * GOLDEN_ANGLE

    particles[index].sphereX =
      Math.cos(angle) * sphereRadius * 0.39

    particles[index].sphereY =
      vertical * 0.39

    particles[index].sphereZ =
      Math.sin(angle) * sphereRadius * 0.39

    if (index % 3 === 0) {
      const ringRadius =
        0.43 + clamp((particles[index].scatterX + 1.4) / 2.8, 0, 1) * 0.27
      const ringAngle = angle + particles[index].seed

      particles[index].isSaturnRing = true
      particles[index].ringRadius = ringRadius
      particles[index].ringX = Math.cos(ringAngle) * ringRadius
      particles[index].ringY =
        Math.sin(ringAngle) * ringRadius * 0.22 +
        particles[index].scatterY * 0.003
      particles[index].ringZ = Math.sin(ringAngle) * ringRadius * 0.98
    }

    const particle = particles[index]
    particle.earthTone = calculateParticleTone(particle, 'earth')
    particle.saturnTone = calculateParticleTone(particle, 'saturn')
    particle.jupiterTone = calculateParticleTone(particle, 'jupiter')
  }

  return {
    particles,
    cols,
    aspect,
  }
}

/* ----------------------------------
   CANVAS RENDERER
---------------------------------- */

function PortraitCanvas({ progress, reduceMotion, stops }) {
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
    let frameId = 0

    let width = 0
    let height = 0
    let pixelRatio = 1

    let assemblyStartedAt = null
    let lastFrameTime = 0
    let cancelled = false

    const draw = (timestamp) => {
      frameId = 0

      if (
        cancelled ||
        !particles ||
        width === 0 ||
        height === 0
      ) {
        return
      }

      // Limit drawing to approximately 40 FPS.
      if (timestamp - lastFrameTime < 25) {
        frameId = window.requestAnimationFrame(draw)
        return
      }

      lastFrameTime = timestamp

      if (assemblyStartedAt === null) {
        assemblyStartedAt = timestamp
      }

      const assemblyProgress = reduceMotion
        ? 1
        : Math.min(
            (timestamp - assemblyStartedAt) / ASSEMBLY_DURATION,
            1,
          )

      const assemblyEase =
        1 - Math.pow(1 - assemblyProgress, 3)

      const camera = getCamera(
        progress.get(),
        stops,
        reduceMotion,
      )
      const colors = getBlendedColors(
        camera.fromTheme,
        camera.toTheme,
        camera.themeProgress,
      )

      const scale =
        Math.min(
          width * 0.82,
          (height * 0.72) / particles.aspect,
        ) * camera.zoom

      const cell = scale / particles.cols
      const centerY = height / 2

      // Separate particles by color and depth.
      const groups = Array.from(
        { length: colors.length * 4 },
        () => [],
      )

      context.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0,
      )

      context.clearRect(0, 0, width, height)

      const time = reduceMotion ? 0 : timestamp * 0.001

      for (
        let index = 0;
        index < particles.particles.length;
        index += 1
      ) {
        const particle = particles.particles[index]

        const from = getParticlePosition(
          particle,
          camera.fromTheme,
          time,
        )

        const to = getParticlePosition(
          particle,
          camera.toTheme,
          time,
        )

        const normalizedX = lerp(
          particle.startX,
          lerp(from[0], to[0], camera.themeProgress),
          assemblyEase,
        )

        const normalizedY = lerp(
          particle.startY,
          lerp(from[1], to[1], camera.themeProgress),
          assemblyEase,
        )

        const normalizedZ = lerp(
          0,
          lerp(from[2], to[2], camera.themeProgress),
          assemblyEase,
        )

        // Simulated perspective projection.
        const perspective =
          1 / Math.max(0.45, 1 - normalizedZ * 0.9)

        const x =
          (normalizedX - camera.x) *
            scale *
            perspective +
          width / 2

        const y =
          (normalizedY - camera.y) *
            scale *
            perspective +
          centerY

        const radius =
          cell * particle.size * perspective * 0.5

        if (
          x < -cell ||
          x > width + cell ||
          y < -cell ||
          y > height + cell
        ) {
          continue
        }

        const depth = clamp(
          0.35 + (normalizedZ + 0.4) * 0.9,
          0.22,
          1,
        )

        const depthBin = Math.min(
          3,
          Math.floor(depth * 4),
        )

        const tone = Math.round(lerp(
          getParticleTone(particle, camera.fromTheme),
          getParticleTone(particle, camera.toTheme),
          camera.themeProgress,
        ))
        const groupIndex = tone * 4 + depthBin

        groups[groupIndex].push(x, y, radius)
      }

      // Draw particles in batches.
      for (
        let groupIndex = 0;
        groupIndex < groups.length;
        groupIndex += 1
      ) {
        const group = groups[groupIndex]

        if (group.length === 0) continue

        const tone = Math.floor(groupIndex / 4)
        const depthBin = groupIndex % 4

        context.beginPath()

        for (
          let index = 0;
          index < group.length;
          index += 3
        ) {
          const x = group[index]
          const y = group[index + 1]
          const radius = group[index + 2]

          context.moveTo(x + radius, y)

          context.arc(
            x,
            y,
            radius,
            0,
            Math.PI * 2,
          )
        }

        context.fillStyle = colors[tone]

        context.globalAlpha =
          0.28 + depthBin * 0.22

        context.shadowColor = colors[tone]
        context.shadowBlur = tone > 2 ? 5 : 1.5

        context.fill()
      }

      context.globalAlpha = 1
      context.shadowBlur = 0

      const hasContinuousAnimation = [
        camera.fromTheme,
        camera.toTheme,
      ].some((theme) =>
        [
          'orbit',
          'earth',
          'saturn',
          'jupiter',
          'signal',
        ].includes(theme),
      )

      if (
        assemblyProgress < 1 ||
        (hasContinuousAnimation && !reduceMotion)
      ) {
        frameId = window.requestAnimationFrame(draw)
      }
    }

    const requestDraw = () => {
      if (!frameId && !cancelled) {
        frameId = window.requestAnimationFrame(draw)
      }
    }

    /* Canvas resizing */

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()

      width = bounds.width
      height = bounds.height

      pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        1.75,
      )

      canvas.width = Math.round(width * pixelRatio)
      canvas.height = Math.round(height * pixelRatio)

      requestDraw()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)

    resize()

    /* Listen to Motion scroll progress */

    const unsubscribe = progress.on(
      'change',
      requestDraw,
    )

    /* Load and sample portrait */

    const cols = window.innerWidth < 640
      ? 96
      : window.innerWidth < 1024
        ? 128
        : 160

    samplePortrait(portrait, cols)
      .then((sampled) => {
        if (cancelled) return

        particles = sampled
        requestDraw()
      })
      .catch((samplingError) => {
        if (cancelled) return

        console.error(
          'Unable to create portrait particles:',
          samplingError,
        )

        setError(true)
      })

    return () => {
      cancelled = true

      window.cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      unsubscribe()
    }
  }, [progress, reduceMotion, stops])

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
