/**
 * A topographic map drawn in code: wobbly contour rings around a few peaks, like the terrain around Salt Lake.
 * It is generated once from a fixed seed, so it looks the same on every visit, and it takes its color from the
 * theme, so it changes when the theme does.
 */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const WIDTH = 1200
const HEIGHT = 800

function buildPaths() {
  const random = mulberry32(2018)
  const peaks = [
    { x: 880, y: 250, rings: 15 },
    { x: 330, y: 560, rings: 11 },
    { x: 1080, y: 640, rings: 7 },
  ]
  const paths: string[] = []
  for (const peak of peaks) {
    // Each peak gets its own shape: a few low-frequency wobbles that grow outward
    const waves = Array.from({ length: 3 }, (_, i) => ({
      freq: 2 + i * 2 + Math.floor(random() * 2),
      phase: random() * Math.PI * 2,
      amp: 0.05 + random() * 0.05,
    }))
    for (let ring = 1; ring <= peak.rings; ring++) {
      const base = ring * 34
      const points: string[] = []
      const steps = 140
      for (let i = 0; i <= steps; i++) {
        const angle = (i / steps) * Math.PI * 2
        let wobble = 1
        for (const w of waves) wobble += w.amp * Math.sin(w.freq * angle + w.phase + ring * 0.12)
        const radius = base * wobble
        points.push(
          `${(peak.x + Math.cos(angle) * radius * 1.25).toFixed(1)} ${(peak.y + Math.sin(angle) * radius).toFixed(1)}`,
        )
      }
      paths.push(`M${points.join("L")}Z`)
    }
  }
  return paths
}

const PATHS = buildPaths()

export default function Topo({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
      stroke="currentColor"
    >
      {PATHS.map((d, i) => (
        <path key={i} d={d} strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}
