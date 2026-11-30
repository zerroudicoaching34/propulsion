import { sequenceAt } from '../three/cinematic'
import { useCineTime } from './panels/AnimationPanel'

const clamp = (v: number) => Math.max(0, Math.min(1, v))

/** Titres de la visite : opacité calculée sur le temps de la cinématique (rendu image par image reproductible). */
export function CinematicOverlay() {
  const t = useCineTime()
  const s = sequenceAt(t)
  const local = t - s.t0
  const big = s.id === 'ext' || s.id === 'aerial'
  const hold = big ? s.t1 - s.t0 - 0.6 : 4.2
  const opacity = clamp(local / 0.9) * clamp((hold - local) / 0.8 + 1)
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div className="absolute inset-x-0 top-0 h-[9%] bg-black" />
      <div className="absolute inset-x-0 bottom-0 h-[9%] bg-black" />
      <div
        className={`absolute left-0 right-0 text-center ${big ? 'top-[36%]' : 'bottom-[13%]'}`}
        style={{ opacity, transform: `translateY(${(1 - clamp(local / 0.9)) * 12}px)` }}
      >
        {big && (
          <svg width="92" height="92" viewBox="0 0 64 64" className="mx-auto mb-3">
            <circle cx="32" cy="32" r="29" fill="none" stroke="#C8A66B" strokeWidth="1.2" />
            <text x="29" y="43" fontFamily="Montserrat" fontWeight="500" fontSize="32" fill="#C8A66B" textAnchor="middle">S</text>
            <text x="44" y="27" fontFamily="Montserrat" fontWeight="600" fontSize="13" fill="#C8A66B" textAnchor="middle">2</text>
          </svg>
        )}
        <div className={`${big ? 'text-2xl md:text-4xl' : 'text-lg md:text-2xl'} font-semibold tracking-[.22em] text-ivory drop-shadow-lg`}>{s.title.toUpperCase()}</div>
        {s.subtitle && <div className="mt-1 text-xs tracking-[.3em] text-gold md:text-sm">{s.subtitle}</div>}
      </div>
    </div>
  )
}
