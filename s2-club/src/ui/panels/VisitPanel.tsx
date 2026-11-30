import { useStore } from '../../state/store'
import { Note, Section } from '../common'

export function VisitPanel() {
  const eye = useStore((s) => s.view.eyeHeight)
  const setView = useStore((s) => s.setView)
  return (
    <div>
      <Section title="Visite immersive">
        <ul className="space-y-1 text-[11px] text-ivory/80">
          <li><b className="text-gold">Ordinateur</b> : cliquez dans la vue pour capturer la souris · ZQSD / WASD ou flèches pour avancer · Maj pour accélérer · Échap pour libérer la souris.</li>
          <li><b className="text-gold">Mobile / tablette</b> : joystick en bas à gauche pour marcher, glissez à droite pour regarder.</li>
          <li>Collisions actives avec les murs, la trémie et les machines. Les portes des locaux sont ouvertes : vestiaires, bureau, salle de formation et sanitaires sont visitables.</li>
        </ul>
      </Section>
      <Section title="Hauteur des yeux">
        <input type="range" min={1.2} max={2.0} step={0.01} value={eye} onChange={(e) => setView({ eyeHeight: +e.target.value })} className="w-full accent-[#C8A66B]" />
        <div className="flex justify-between text-[11px] text-ivory/70"><span>1,20 m</span><b className="text-gold">{eye.toFixed(2).replace('.', ',')} m</b><span>2,00 m</span></div>
        <div className="mt-1 flex flex-wrap gap-1">
          {[[1.5, 1.4], [1.65, 1.53], [1.8, 1.68], [1.95, 1.82], [2.1, 1.96]].map(([h, e]) => (
            <button key={h} className="btn" onClick={() => setView({ eyeHeight: e })}>{h.toFixed(2).replace('.', ',')} m</button>
          ))}
        </div>
        <Note>Hauteur des yeux ≈ 93 % de la taille. Les gabarits 1,50 → 2,10 m correspondent aux silhouettes de la simulation d’occupation.</Note>
      </Section>
    </div>
  )
}
