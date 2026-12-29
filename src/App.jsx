import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import './App.css'

let starSeed = 73421
const randomStarValue = () => {
  starSeed = (starSeed * 1664525 + 1013904223) % 4294967296
  return starSeed / 4294967296
}

const BACKGROUND_STARS = Array.from({ length: 1500 }, (_, index) => {
  return {
    id: index,
    x: randomStarValue() * 1200,
    y: randomStarValue() * 800,
    radius: 0.3 + randomStarValue() * 0.75,
    opacity: 0.18 + randomStarValue() * 0.6,
  }
})

function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <svg
        className="backdrop__starfield"
        viewBox="0 0 1200 800"
        preserveAspectRatio="none"
        focusable="false"
      >
        <g className="backdrop__stars-fine">
          {BACKGROUND_STARS.map((star) => (
            <circle
              key={star.id}
              cx={star.x}
              cy={star.y}
              r={star.radius}
              opacity={star.opacity}
            />
          ))}
        </g>
        <g className="backdrop__stars-bright">
          <circle cx="92" cy="510" r="2" />
          <circle cx="176" cy="429" r="1.5" />
          <circle cx="247" cy="464" r="2.5" />
          <circle cx="304" cy="373" r="1.5" />
          <circle cx="386" cy="404" r="1.5" />
          <circle cx="814" cy="408" r="1.5" />
          <circle cx="883" cy="346" r="2" />
          <circle cx="961" cy="374" r="1.5" />
          <circle cx="1040" cy="292" r="2.5" />
          <circle cx="1112" cy="331" r="1.5" />
          <circle cx="146" cy="235" r="1.5" />
          <circle cx="215" cy="198" r="2" />
          <circle cx="269" cy="247" r="1.5" />
          <circle cx="330" cy="202" r="1.5" />
          <circle cx="857" cy="210" r="1.5" />
          <circle cx="923" cy="168" r="2" />
          <circle cx="985" cy="218" r="1.5" />
          <circle cx="1066" cy="183" r="2" />
          <circle cx="195" cy="612" r="2" />
          <circle cx="259" cy="560" r="1.5" />
          <circle cx="326" cy="588" r="1.5" />
          <circle cx="886" cy="583" r="1.5" />
          <circle cx="950" cy="537" r="2" />
          <circle cx="1020" cy="566" r="1.5" />
        </g>
        <g className="backdrop__twinkles">
          <path d="M118 335v14m-7-7h14" />
          <path d="M1084 451v18m-9-9h18" />
          <path d="M407 175v12m-6-6h12" />
          <path d="M796 604v14m-7-7h14" />
          <path d="M1010 94v12m-6-6h12" />
        </g>
      </svg>
    </div>
  )
}

function App() {
  return (
    <>
      <Backdrop />
      <Home />
      <Navbar />
    </>
  )
}

export default App