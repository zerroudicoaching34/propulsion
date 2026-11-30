import { useEffect, useRef, useState } from 'react'
import { DURATION, SEQUENCES, sequenceAt } from '../../three/cinematic'
import { cine, setCineTime } from '../../three/Scene'
import { recordCanvas } from '../capture'
import { Note, Section } from '../common'

export function useCineTime() {
  const [t, setT] = useState(cine.t)
  useEffect(() => {
    const f = (v: number) => setT(v)
    cine.listeners.add(f)
    return () => { cine.listeners.delete(f) }
  }, [])
  return t
}

const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

export function AnimationPanel() {
  const t = useCineTime()
  const [playing, setPlaying] = useState(cine.playing)
  const [rec, setRec] = useState(false)
  const stopRec = useRef<null | (() => void)>(null)
  useEffect(() => { const id = setInterval(() => setPlaying(cine.playing), 200); return () => clearInterval(id) }, [])
  const play = () => { if (cine.t >= DURATION) setCineTime(0); cine.playing = true; setPlaying(true) }
  const pause = () => { cine.playing = false; setPlaying(false) }
  const cur = sequenceAt(t)
  return (
    <div>
      <Section title="Visite architecturale animée">
        <div className="flex items-center gap-1">
          {playing ? <button className="btn btn-gold" onClick={pause}>❚❚ Pause</button> : <button className="btn btn-gold" onClick={play}>▶ {t > 0 && t < DURATION ? 'Reprendre' : 'Lecture'}</button>}
          <button className="btn" onClick={() => { setCineTime(0); play() }}>⟲ Début</button>
          <select className="field !w-auto" defaultValue="1" onChange={(e) => { cine.speed = +e.target.value }}>
            <option value="0.5">×0,5</option><option value="1">×1</option><option value="2">×2</option>
          </select>
          <span className="ml-auto text-xs tabular-nums text-gold">{fmt(t)} / {fmt(DURATION)}</span>
        </div>
        <input type="range" min={0} max={DURATION} step={0.1} value={t} onChange={(e) => setCineTime(+e.target.value)} className="mt-2 w-full accent-[#C8A66B]" />
      </Section>
      <Section title="Séquences">
        <div className="space-y-1">
          {SEQUENCES.map((s) => (
            <button key={s.id} onClick={() => setCineTime(s.t0 + 0.01)} className={`block w-full rounded-md border px-2 py-1 text-left text-[11px] ${cur.id === s.id ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-gold/40'}`}>
              <span className="tabular-nums text-gold">{fmt(s.t0)}–{fmt(s.t1)}</span> · {s.title}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Export vidéo">
        <button className="btn w-full" disabled={rec} onClick={() => {
          setRec(true); setCineTime(0); cine.speed = 1; play()
          stopRec.current = recordCanvas(DURATION, () => setRec(false))
          if (!stopRec.current) setRec(false)
        }}>{rec ? 'Enregistrement en cours… (laisser l’onglet visible)' : 'Enregistrer la visite (WebM, temps réel)'}</button>
        {rec && <button className="btn mt-1 w-full" onClick={() => { stopRec.current?.(); pause() }}>Arrêter et télécharger</button>}
        <Note>L’enregistrement capture le canvas en temps réel (navigateurs Chrome, Edge, Firefox). Un rendu MP4 image par image est aussi possible via le script décrit dans le README.</Note>
      </Section>
    </div>
  )
}
