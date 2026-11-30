/**
 * Modèles procéduraux des équipements — approximations géométriques identifiées comme telles
 * (aucun modèle constructeur libre de droits n'était disponible). Chaque modèle respecte exactement
 * l'empreinte L × W de son catalogue : x ∈ [−W/2, W/2], z ∈ [−L/2, L/2], avant = +z, sol = y 0.
 */
import type { JSX } from 'react'
import type { ModelKind } from '../data/catalog'
import type { MatKey } from './materials'
import { Ball, Beam, Box, Handle, Horn, Pad, Plate, Ring, Stack, Tube } from './kit'

export interface ModelProps { L: number; W: number; H: number; up: MatKey; stored: boolean }
type V3 = [number, number, number]

/** Longerons de base au sol. */
function BaseRails({ L, W, inset = 0.06, h = 0.07 }: { L: number; W: number; inset?: number; h?: number }) {
  const x = W / 2 - inset
  return (
    <>
      <Box p={[-x, h / 2, 0]} s={[0.09, h, L - 0.02]} />
      <Box p={[x, h / 2, 0]} s={[0.09, h, L - 0.02]} />
      <Box p={[0, h / 2, -L / 2 + 0.06]} s={[W - 0.02, h, 0.09]} />
      <Box p={[0, h / 2, L / 2 - 0.06]} s={[W - 0.02, h, 0.09]} />
    </>
  )
}

function Badge({ p, w = 0.18 }: { p: V3; w?: number }) {
  return <Box p={p} s={[w, 0.05, 0.012]} m="champagne" />
}

// ───────────────────────── LOWER BODY ─────────────────────────

function Pendulum({ L, W, H, up }: ModelProps) {
  const zb = -L / 2 + 0.35, zf = L / 2 - 0.45
  return (
    <group>
      <BaseRails L={L} W={W} />
      {/* tour arrière portant l'axe pendulaire */}
      <Beam a={[-W / 2 + 0.12, 0.07, zb]} b={[-W / 2 + 0.12, H - 0.1, zb + 0.25]} s={0.1} />
      <Beam a={[W / 2 - 0.12, 0.07, zb]} b={[W / 2 - 0.12, H - 0.1, zb + 0.25]} s={0.1} />
      <Tube a={[-W / 2 + 0.1, H - 0.12, zb + 0.25]} b={[W / 2 - 0.1, H - 0.12, zb + 0.25]} r={0.05} m="champagne" />
      {/* bras pendulaire vers les épaulières */}
      <Beam a={[-0.22, H - 0.15, zb + 0.25]} b={[-0.22, 1.25, 0.25]} s={0.09} m="frameViolet" />
      <Beam a={[0.22, H - 0.15, zb + 0.25]} b={[0.22, 1.25, 0.25]} s={0.09} m="frameViolet" />
      <Pad p={[-0.17, 1.33, 0.32]} s={[0.12, 0.09, 0.3]} m={up} />
      <Pad p={[0.17, 1.33, 0.32]} s={[0.12, 0.09, 0.3]} m={up} />
      <Pad p={[0, 1.0, 0.12]} s={[0.42, 0.55, 0.09]} r={[-0.35, 0, 0]} m={up} />
      {/* plateforme de pieds inclinée */}
      <Box p={[0, 0.2, zf - 0.15]} s={[0.85, 0.04, 0.7]} r={[0.32, 0, 0]} m="steel" />
      <Beam a={[-0.42, 0.07, zf + 0.2]} b={[-0.42, 0.38, zf - 0.45]} s={0.07} />
      <Beam a={[0.42, 0.07, zf + 0.2]} b={[0.42, 0.38, zf - 0.45]} s={0.07} />
      {/* poignées */}
      <Handle a={[-0.36, 1.12, 0.45]} b={[-0.36, 1.12, 0.7]} />
      <Handle a={[0.36, 1.12, 0.45]} b={[0.36, 1.12, 0.7]} />
      {/* tenons de chargement arrière */}
      <Horn p={[-0.26, 1.45, -0.05]} dir={-1} len={0.32} plates={3} />
      <Horn p={[0.26, 1.45, -0.05]} dir={1} len={0.32} plates={3} />
      {/* rangement de disques intégré */}
      <Horn p={[-W / 2 + 0.12, 0.5, zb + 0.6]} dir={1} len={0.22} plates={2} />
      <Badge p={[0, H - 0.02, zb + 0.3]} w={0.3} />
    </group>
  )
}

function LegPress({ L, W, H, up }: ModelProps) {
  // Chariot sur glissières à 45°, montant vers l'arrière ; siège à l'avant.
  const z0 = 0.35, z1 = -L / 2 + 0.15
  const rail = (x: number) => <Beam a={[x, 0.2, z0]} b={[x, H - 0.05, z1]} s={0.08} />
  const t = 0.42
  const cz = z0 + (z1 - z0) * t, cy = 0.2 + (H - 0.25) * t
  return (
    <group>
      <BaseRails L={L} W={W} />
      {rail(-0.38)}{rail(0.38)}
      <Beam a={[-0.38, 0.07, z1 + 0.05]} b={[-0.38, H - 0.05, z1]} s={0.09} />
      <Beam a={[0.38, 0.07, z1 + 0.05]} b={[0.38, H - 0.05, z1]} s={0.09} />
      {/* chariot + plateau de pieds */}
      <Box p={[0, cy + 0.1, cz]} s={[0.92, 0.06, 0.62]} r={[-Math.PI / 4, 0, 0]} m="frameViolet" />
      <Box p={[0, cy + 0.22, cz + 0.12]} s={[0.86, 0.66, 0.035]} r={[Math.PI / 4, 0, 0]} m="steel" />
      <Horn p={[-0.46, cy + 0.08, cz]} dir={-1} len={0.18} plates={3} />
      <Horn p={[0.46, cy + 0.08, cz]} dir={1} len={0.18} plates={3} />
      {/* siège et dossier */}
      <Beam a={[0, 0.07, 0.7]} b={[0, 0.42, 0.7]} s={0.1} />
      <Pad p={[0, 0.46, 0.78]} s={[0.46, 0.09, 0.4]} r={[0.25, 0, 0]} m={up} />
      <Pad p={[0, 0.72, 1.02]} s={[0.46, 0.62, 0.09]} r={[-0.75, 0, 0]} m={up} />
      <Handle a={[-0.3, 0.42, 0.78]} b={[-0.3, 0.42, 0.55]} />
      <Handle a={[0.3, 0.42, 0.78]} b={[0.3, 0.42, 0.55]} />
      <Badge p={[0, H - 0.02, z1 + 0.04]} w={0.3} />
    </group>
  )
}

function HipThrust({ L, W, up }: ModelProps) {
  return (
    <group>
      <BaseRails L={L} W={W} />
      {/* banc dorsal à l'arrière */}
      <Beam a={[0, 0.07, -L / 2 + 0.35]} b={[0, 0.38, -L / 2 + 0.35]} s={0.1} />
      <Pad p={[0, 0.43, -L / 2 + 0.32]} s={[0.7, 0.12, 0.34]} m={up} />
      {/* bras rotatif sur pivot avant avec coussin de hanches */}
      <Beam a={[-W / 2 + 0.1, 0.07, 0.35]} b={[-W / 2 + 0.1, 0.62, 0.35]} s={0.1} />
      <Beam a={[W / 2 - 0.1, 0.07, 0.35]} b={[W / 2 - 0.1, 0.62, 0.35]} s={0.1} />
      <Tube a={[-W / 2 + 0.1, 0.62, 0.35]} b={[W / 2 - 0.1, 0.62, 0.35]} r={0.045} m="champagne" />
      <Beam a={[-0.42, 0.62, 0.35]} b={[-0.42, 0.62, -0.25]} s={0.08} m="frameViolet" />
      <Beam a={[0.42, 0.62, 0.35]} b={[0.42, 0.62, -0.25]} s={0.08} m="frameViolet" />
      <Pad p={[0, 0.6, -0.2]} s={[0.78, 0.12, 0.2]} m={up} />
      <Horn p={[-0.46, 0.66, 0.05]} dir={-1} len={0.3} plates={3} />
      <Horn p={[0.46, 0.66, 0.05]} dir={1} len={0.3} plates={3} />
      {/* plateforme de pieds */}
      <Box p={[0, 0.1, 0.65]} s={[1.0, 0.05, 0.55]} m="steel" />
      <Badge p={[0, 0.66, 0.42]} />
    </group>
  )
}

function LegExt({ L, W, up }: ModelProps) {
  const sx = 0.18
  return (
    <group>
      <BaseRails L={L} W={W} />
      {/* pile sélectorisée côté gauche (hybride : tenon de chargement) */}
      <Stack p={[-W / 2 + 0.22, 0.07, -0.25]} w={0.28} d={0.14} h={1.4} />
      <Beam a={[-W / 2 + 0.1, 0.07, -0.45]} b={[-W / 2 + 0.1, 1.55, -0.45]} s={0.09} />
      <Beam a={[-W / 2 + 0.1, 1.55, -0.45]} b={[-W / 2 + 0.1, 1.55, 0.0]} s={0.09} />
      <Horn p={[-W / 2 + 0.12, 0.9, 0.05]} axis="z" dir={1} len={0.2} plates={1} />
      {/* siège, dossier */}
      <Beam a={[sx, 0.07, 0.05]} b={[sx, 0.5, 0.05]} s={0.1} />
      <Pad p={[sx, 0.55, 0.1]} s={[0.44, 0.1, 0.48]} m={up} />
      <Pad p={[sx, 0.92, -0.2]} s={[0.44, 0.65, 0.1]} r={[-0.18, 0, 0]} m={up} />
      {/* bras à came avec rouleaux */}
      <Tube a={[-0.1, 0.55, 0.38]} b={[0.48, 0.55, 0.38]} r={0.05} m="champagne" />
      <Beam a={[0.46, 0.55, 0.38]} b={[0.46, 0.2, 0.62]} s={0.07} m="frameViolet" />
      <Tube a={[0.05, 0.22, 0.64]} b={[0.42, 0.22, 0.64]} r={0.06} m={up} />
      <Handle a={[sx - 0.3, 0.5, 0.2]} b={[sx - 0.3, 0.5, -0.05]} />
      <Handle a={[sx + 0.3, 0.5, 0.2]} b={[sx + 0.3, 0.5, -0.05]} />
      <Badge p={[-W / 2 + 0.22, 1.62, -0.25]} />
    </group>
  )
}

function Adductor({ L, W, up }: ModelProps) {
  return (
    <group>
      <BaseRails L={L} W={W} />
      <Stack p={[0, 0.07, -L / 2 + 0.2]} w={0.32} d={0.14} h={1.4} />
      <Beam a={[-0.3, 0.07, -L / 2 + 0.12]} b={[-0.3, 1.55, -L / 2 + 0.12]} s={0.09} />
      <Beam a={[0.3, 0.07, -L / 2 + 0.12]} b={[0.3, 1.55, -L / 2 + 0.12]} s={0.09} />
      <Beam a={[0, 0.07, 0.1]} b={[0, 0.5, 0.1]} s={0.1} />
      <Pad p={[0, 0.54, 0.15]} s={[0.46, 0.1, 0.42]} m={up} />
      <Pad p={[0, 0.95, -0.12]} s={[0.46, 0.7, 0.1]} r={[-0.25, 0, 0]} m={up} />
      {/* bras de jambes ouverts */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[s * 0.2, 0.42, 0.25]} b={[s * 0.62, 0.42, 0.55]} r={0.035} m="frameViolet" />
          <Pad p={[s * 0.62, 0.5, 0.58]} s={[0.1, 0.22, 0.28]} m={up} />
          <Pad p={[s * 0.48, 0.32, 0.68]} s={[0.1, 0.14, 0.18]} m={up} />
        </group>
      ))}
      <Horn p={[0.28, 0.9, -L / 2 + 0.2]} dir={1} len={0.25} plates={1} />
      <Badge p={[0, 1.62, -L / 2 + 0.12]} />
    </group>
  )
}

function Nordic({ L, W, stored, up }: ModelProps) {
  if (stored) {
    return (
      <group>
        <Box p={[0, 0.53, 0]} s={[W - 0.05, 1.0, 0.12]} m="frame" />
        <Pad p={[0, 0.6, 0.1]} s={[W - 0.12, 0.8, 0.08]} m={up} />
        <Tube a={[-W / 2 + 0.06, 0.95, 0.14]} b={[W / 2 - 0.06, 0.95, 0.14]} r={0.045} m={up} />
      </group>
    )
  }
  return (
    <group>
      <Box p={[0, 0.05, 0]} s={[W - 0.04, 0.08, L - 0.04]} />
      <Pad p={[0, 0.16, 0.15]} s={[W - 0.12, 0.1, 0.6]} m={up} />
      {/* rouleaux de chevilles à l'arrière */}
      <Beam a={[0, 0.07, -L / 2 + 0.12]} b={[0, 0.42, -L / 2 + 0.12]} s={0.08} />
      <Tube a={[-0.25, 0.42, -L / 2 + 0.12]} b={[0.25, 0.42, -L / 2 + 0.12]} r={0.05} m={up} />
      <Tube a={[-0.25, 0.28, -L / 2 + 0.18]} b={[0.25, 0.28, -L / 2 + 0.18]} r={0.05} m={up} />
      <Ball p={[-W / 2 + 0.05, 0.05, -L / 2 + 0.05]} r={0.04} m="plastic" />
      <Ball p={[W / 2 - 0.05, 0.05, -L / 2 + 0.05]} r={0.04} m="plastic" />
    </group>
  )
}

function NordicMax(p: ModelProps) {
  return (
    <group>
      <Nordic {...p} />
      <Beam a={[-p.W / 2 + 0.05, 0.07, p.L / 2 - 0.1]} b={[-p.W / 2 + 0.05, 0.8, p.L / 2 - 0.1]} s={0.06} />
      <Beam a={[p.W / 2 - 0.05, 0.07, p.L / 2 - 0.1]} b={[p.W / 2 - 0.05, 0.8, p.L / 2 - 0.1]} s={0.06} />
      <Handle a={[-p.W / 2 + 0.05, 0.8, p.L / 2 - 0.1]} b={[p.W / 2 - 0.05, 0.8, p.L / 2 - 0.1]} />
    </group>
  )
}

// ───────────────────────── CHEST / BACK ─────────────────────────

function InclinePress({ L, W, H, up }: ModelProps) {
  const pz = -L / 2 + 0.2
  return (
    <group>
      <BaseRails L={L} W={W} />
      {/* portique arrière + axes */}
      <Beam a={[-W / 2 + 0.12, 0.07, pz]} b={[-W / 2 + 0.12, H - 0.1, pz]} s={0.1} />
      <Beam a={[W / 2 - 0.12, 0.07, pz]} b={[W / 2 - 0.12, H - 0.1, pz]} s={0.1} />
      <Tube a={[-W / 2 + 0.12, H - 0.12, pz]} b={[W / 2 - 0.12, H - 0.12, pz]} r={0.05} m="champagne" />
      {/* banc incliné */}
      <Pad p={[0, 0.5, 0.45]} s={[0.42, 0.1, 0.38]} m={up} />
      <Pad p={[0, 0.95, 0.12]} s={[0.42, 0.85, 0.1]} r={[-0.55, 0, 0]} m={up} />
      <Beam a={[0, 0.07, 0.45]} b={[0, 0.46, 0.45]} s={0.1} />
      <Beam a={[0, 0.07, -0.05]} b={[0, 0.7, -0.05]} s={0.08} />
      {/* bras indépendants convergents */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Beam a={[s * (W / 2 - 0.12), H - 0.12, pz]} b={[s * 0.48, 1.25, 0.55]} s={0.075} m="frameViolet" />
          <Handle a={[s * 0.48, 1.25, 0.55]} b={[s * 0.3, 1.2, 0.62]} />
          <Horn p={[s * (W / 2 - 0.12), 1.55, -0.1]} dir={s as 1 | -1} len={0.22} plates={2} />
        </group>
      ))}
      <Badge p={[0, H - 0.02, pz]} w={0.3} />
    </group>
  )
}

function PecDelt({ L, W, H, up }: ModelProps) {
  return (
    <group>
      <BaseRails L={L} W={W} inset={0.2} />
      <Stack p={[0, 0.07, -L / 2 + 0.12]} w={0.3} d={0.12} h={1.5} />
      <Beam a={[-0.24, 0.07, -L / 2 + 0.06]} b={[-0.24, H - 0.05, -L / 2 + 0.06]} s={0.09} />
      <Beam a={[0.24, 0.07, -L / 2 + 0.06]} b={[0.24, H - 0.05, -L / 2 + 0.06]} s={0.09} />
      <Beam a={[-0.24, H - 0.05, -L / 2 + 0.06]} b={[0.24, H - 0.05, -L / 2 + 0.06]} s={0.09} />
      {/* assise et coussin pectoral / dorsal */}
      <Beam a={[0, 0.07, 0.2]} b={[0, 0.5, 0.2]} s={0.09} />
      <Pad p={[0, 0.55, 0.25]} s={[0.4, 0.1, 0.38]} m={up} />
      <Pad p={[0, 1.0, 0.05]} s={[0.36, 0.6, 0.1]} m={up} />
      {/* bras rotatifs en hauteur */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[s * 0.12, 1.75, 0.02]} b={[s * 0.12, 1.95, 0.02]} r={0.05} m="champagne" />
          <Beam a={[s * 0.12, 1.75, 0.02]} b={[s * (W / 2 - 0.05), 1.55, 0.12]} s={0.065} m="frameViolet" />
          <Tube a={[s * (W / 2 - 0.05), 1.55, 0.12]} b={[s * (W / 2 - 0.05), 1.0, 0.18]} r={0.03} m="frameViolet" />
          <Handle a={[s * (W / 2 - 0.05), 1.3, 0.18]} b={[s * (W / 2 - 0.05), 1.05, 0.22]} />
        </group>
      ))}
      <Badge p={[0, H - 0.1, -L / 2 + 0.01]} />
    </group>
  )
}

function SeatedRow({ L, W, up }: ModelProps) {
  return (
    <group>
      <BaseRails L={L} W={W} />
      <Beam a={[0, 0.07, 0.35]} b={[0, 0.45, 0.35]} s={0.1} />
      <Pad p={[0, 0.5, 0.42]} s={[0.42, 0.1, 0.4]} m={up} />
      {/* plastron */}
      <Beam a={[0, 0.07, -0.05]} b={[0, 1.0, -0.05]} s={0.09} />
      <Pad p={[0, 1.05, 0.02]} s={[0.36, 0.5, 0.1]} r={[0.12, 0, 0]} m={up} />
      {/* leviers pivotant à l'avant-haut, poignées devant le plastron */}
      <Beam a={[-W / 2 + 0.1, 0.07, -L / 2 + 0.2]} b={[-W / 2 + 0.1, 1.45, -L / 2 + 0.2]} s={0.09} />
      <Beam a={[W / 2 - 0.1, 0.07, -L / 2 + 0.2]} b={[W / 2 - 0.1, 1.45, -L / 2 + 0.2]} s={0.09} />
      <Tube a={[-W / 2 + 0.1, 1.45, -L / 2 + 0.2]} b={[W / 2 - 0.1, 1.45, -L / 2 + 0.2]} r={0.045} m="champagne" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Beam a={[s * 0.4, 1.45, -L / 2 + 0.2]} b={[s * 0.4, 0.95, -0.35]} s={0.07} m="frameViolet" />
          <Handle a={[s * 0.4, 0.95, -0.35]} b={[s * 0.22, 0.95, -0.35]} />
          <Horn p={[s * 0.44, 1.2, -0.45]} dir={s as 1 | -1} len={0.22} plates={2} />
        </group>
      ))}
      <Pad p={[0, 0.25, -0.55]} s={[0.5, 0.06, 0.25]} r={[0.6, 0, 0]} m="steel" />
      <Badge p={[0, 1.52, -L / 2 + 0.2]} />
    </group>
  )
}

function Pulldown({ L, W, H, up }: ModelProps) {
  const pz = -L / 2 + 0.3
  return (
    <group>
      <BaseRails L={L} W={W} />
      <Beam a={[0, 0.07, pz]} b={[0, H, pz]} s={0.12} />
      <Beam a={[0, H, pz]} b={[0, H, 0.35]} s={0.1} />
      <Tube a={[-0.25, H - 0.05, 0.35]} b={[0.25, H - 0.05, 0.35]} r={0.05} m="champagne" />
      {/* siège + rouleaux de cuisses */}
      <Beam a={[0, 0.07, 0.4]} b={[0, 0.45, 0.4]} s={0.1} />
      <Pad p={[0, 0.5, 0.45]} s={[0.42, 0.1, 0.4]} m={up} />
      <Beam a={[0, 0.45, 0.2]} b={[0, 0.75, 0.2]} s={0.07} />
      <Tube a={[-0.25, 0.78, 0.22]} b={[0.25, 0.78, 0.22]} r={0.065} m={up} />
      {/* bras convergents */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Beam a={[s * 0.25, H - 0.05, 0.35]} b={[s * 0.5, 1.75, 0.65]} s={0.07} m="frameViolet" />
          <Handle a={[s * 0.5, 1.75, 0.65]} b={[s * 0.4, 1.6, 0.68]} />
          <Horn p={[s * 0.32, H - 0.25, -0.45]} dir={s as 1 | -1} len={0.22} plates={2} />
        </group>
      ))}
      <Horn p={[0.08, 0.55, pz + 0.2]} dir={1} len={0.3} plates={2} />
      <Badge p={[0, H - 0.25, pz + 0.07]} />
    </group>
  )
}

function SealRow({ L, W, stored, up }: ModelProps) {
  if (stored) {
    // rangé sur le côté contre le mur : L et W permutés dans l'empreinte rangée
    return (
      <group rotation={[0, Math.PI / 2, 0]}>
        <Box p={[0, 0.45, 0]} s={[0.08, 0.85, W * 0.95]} />
        <Pad p={[0.12, 0.85, 0]} s={[0.12, 0.3, W * 0.9]} m={up} />
      </group>
    )
  }
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Beam a={[-W / 2 + 0.08, 0.04, s * (L / 2 - 0.15)]} b={[W / 2 - 0.08, 0.04, s * (L / 2 - 0.15)]} s={0.07} />
          <Beam a={[0, 0.04, s * (L / 2 - 0.15)]} b={[0, 0.9, s * (L / 2 - 0.25)]} s={0.08} />
        </group>
      ))}
      <Pad p={[0, 0.96, 0]} s={[0.36, 0.12, L - 0.2]} m={up} />
      {/* crochets de barre sous le banc + barre cambrée posée */}
      <Beam a={[-0.22, 0.35, 0.25]} b={[-0.22, 0.6, 0.25]} s={0.05} />
      <Beam a={[0.22, 0.35, 0.25]} b={[0.22, 0.6, 0.25]} s={0.05} />
      <Tube a={[-1.05, 0.58, 0.25]} b={[-0.3, 0.58, 0.25]} r={0.014} m="chrome" />
      <Tube a={[-0.3, 0.58, 0.25]} b={[-0.15, 0.48, 0.25]} r={0.014} m="chrome" />
      <Tube a={[-0.15, 0.48, 0.25]} b={[0.15, 0.48, 0.25]} r={0.014} m="chrome" />
      <Tube a={[0.15, 0.48, 0.25]} b={[0.3, 0.58, 0.25]} r={0.014} m="chrome" />
      <Tube a={[0.3, 0.58, 0.25]} b={[1.05, 0.58, 0.25]} r={0.014} m="chrome" />
      <Ball p={[-W / 2 + 0.08, 0.04, L / 2 - 0.15]} r={0.04} m="plastic" />
    </group>
  )
}

// ───────────────────────── CHARGES LIBRES ─────────────────────────

function Barbell({ y, z, len = 2.2 }: { y: number; z: number; len?: number }) {
  return (
    <group>
      <Tube a={[-len / 2, y, z]} b={[len / 2, y, z]} r={0.014} m="chrome" />
      <Tube a={[-len / 2, y, z]} b={[-len / 2 + 0.42, y, z]} r={0.025} m="chrome" />
      <Tube a={[len / 2 - 0.42, y, z]} b={[len / 2, y, z]} r={0.025} m="chrome" />
      <Plate p={[-len / 2 + 0.5, y, z]} />
      <Plate p={[len / 2 - 0.5, y, z]} />
    </group>
  )
}

function Rack({ L, W, H, stored }: ModelProps) {
  const back = -L / 2 + 0.05
  if (stored) {
    return (
      <group>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Beam a={[s * (W / 2 - 0.05), 0, back]} b={[s * (W / 2 - 0.05), H, back]} s={0.075} />
            <Beam a={[s * (W / 2 - 0.05), 0.02, back + 0.12]} b={[s * (W / 2 - 0.05), H - 0.1, back + 0.12]} s={0.075} m="frameViolet" />
          </group>
        ))}
        <Tube a={[-W / 2 + 0.05, H - 0.1, back + 0.12]} b={[W / 2 - 0.05, H - 0.1, back + 0.12]} r={0.016} m="chrome" />
        <Box p={[0, H - 0.25, back - 0.02]} s={[0.32, 0.08, 0.012]} m="champagne" />
      </group>
    )
  }
  const front = L / 2 - 0.05
  return (
    <group>
      {[-1, 1].map((s) => {
        const x = s * (W / 2 - 0.05)
        return (
          <group key={s}>
            <Beam a={[x, 0, back]} b={[x, H, back]} s={0.075} />
            <Beam a={[x, 0, front]} b={[x, H - 0.05, front]} s={0.075} m="frameViolet" />
            <Beam a={[x, H - 0.05, back]} b={[x, H - 0.05, front]} s={0.075} />
            {/* trous de réglage */}
            {Array.from({ length: 18 }, (_, i) => <Box key={i} p={[x, 0.35 + i * 0.1, front + 0.039]} s={[0.022, 0.022, 0.004]} m="champagne" />)}
            {/* J-cups + bras de sécurité */}
            <Box p={[x - s * 0.02, 1.35, front + 0.08]} s={[0.06, 0.1, 0.14]} />
            <Beam a={[x, 0.72, front]} b={[x, 0.72, front + 0.6]} s={0.06} m="steel" />
            {/* bras de dips (repliés vers l'avant) */}
            <Beam a={[x, 1.15, front]} b={[x * 0.35, 1.15, front + 0.45]} s={0.045} />
          </group>
        )
      })}
      <Tube a={[-W / 2 + 0.05, H - 0.05, front + 0.05]} b={[W / 2 - 0.05, H - 0.05, front + 0.05]} r={0.016} m="chrome" />
      <Box p={[0, 0.01, 0]} s={[W, 0.02, L - 0.1]} m="wood" />
      <Barbell y={1.37} z={front + 0.1} />
      <Box p={[0, H - 0.25, back - 0.02]} s={[0.32, 0.08, 0.012]} m="champagne" />
    </group>
  )
}

function Bench({ L, W, stored, up }: ModelProps) {
  if (stored) {
    return (
      <group>
        <Pad p={[0, 0.7, 0]} s={[0.3, 1.25, 0.1]} m={up} />
        <Box p={[0, 0.06, 0.08]} s={[W - 0.06, 0.08, 0.3]} />
        <Ball p={[0, 0.06, 0.2]} r={0.05} m="plastic" />
      </group>
    )
  }
  return (
    <group>
      <Beam a={[0, 0.06, -L / 2 + 0.05]} b={[0, 0.06, L / 2 - 0.05]} s={0.08} />
      <Beam a={[-W / 2 + 0.05, 0.04, L / 2 - 0.1]} b={[W / 2 - 0.05, 0.04, L / 2 - 0.1]} s={0.07} />
      <Beam a={[-W / 2 + 0.05, 0.04, -L / 2 + 0.1]} b={[W / 2 - 0.05, 0.04, -L / 2 + 0.1]} s={0.07} />
      <Beam a={[0, 0.06, 0.1]} b={[0, 0.4, 0.1]} s={0.08} />
      <Pad p={[0, 0.44, 0.35]} s={[0.3, 0.08, 0.35]} m={up} />
      <Pad p={[0, 0.52, -0.2]} s={[0.3, 0.08, 0.8]} r={[0.25, 0, 0]} m={up} />
    </group>
  )
}

function Dips({ L, W, H }: ModelProps) {
  const back = -L / 2 + 0.03
  return (
    <group>
      <Box p={[0, H - 0.35, back]} s={[W - 0.1, 0.5, 0.04]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Beam a={[s * 0.27, H - 0.3, back]} b={[s * 0.27, H - 0.3, L / 2 - 0.03]} s={0.05} />
          <Handle a={[s * 0.27, H - 0.26, back + 0.2]} b={[s * 0.27, H - 0.26, L / 2 - 0.03]} />
          <Beam a={[s * 0.27, H - 0.55, back]} b={[s * 0.27, H - 0.32, back + 0.35]} s={0.04} />
        </group>
      ))}
      <Pad p={[0, H - 0.85, back + 0.05]} s={[0.35, 0.4, 0.06]} m="padBlack" />
    </group>
  )
}

function DbRack({ L, W, H }: ModelProps) {
  const pairs = 11
  return (
    <group>
      {[-1, 0, 1].map((k) => (
        <Beam key={k} a={[k * (W / 2 - 0.06), 0, -L / 2 + 0.1]} b={[k * (W / 2 - 0.06), H, -L / 2 + 0.15]} s={0.07} />
      ))}
      {[0.42, 0.82].map((y, t) => (
        <group key={t}>
          <Box p={[0, y, t === 0 ? 0.08 : -0.08]} s={[W - 0.02, 0.04, 0.42]} r={[0.15, 0, 0]} />
          {Array.from({ length: pairs }, (_, i) => {
            const idx = t === 0 ? 11 + i : i
            const kg = idx < 4 ? 2 + idx * 2 : idx < 9 ? 10 + (idx - 4) * 2 : 20 + (idx - 9) * 2.5
            const r = 0.045 + kg * 0.0016
            const x = -W / 2 + 0.12 + i * ((W - 0.24) / (pairs - 1))
            return (
              <group key={i} position={[x, y + 0.03 + r, t === 0 ? 0.08 : -0.08]}>
                <Tube a={[-0.05, 0, -0.17]} b={[-0.05, 0, 0.17]} r={r} m="plate" lo />
                <Tube a={[0.05, 0, -0.17]} b={[0.05, 0, 0.17]} r={r} m="plate" lo />
                <Box p={[0, 0, 0]} s={[0.012, r * 1.4, 0.3]} m="champagne" />
              </group>
            )
          })}
        </group>
      ))}
    </group>
  )
}

function PlateStorage({ L, W, H }: ModelProps) {
  const back = -L / 2 + 0.03
  return (
    <group>
      <Box p={[0, H / 2, back]} s={[W, H, 0.04]} m="frame" />
      {[0, 1, 2].map((col) => [0.45, 1.05].map((y, row) => {
        const x = -W / 2 + 0.3 + col * ((W - 0.6) / 2)
        const big = row === 0
        return (
          <group key={`${col}-${row}`}>
            <Tube a={[x, y, back]} b={[x, y, back + 0.3]} r={0.025} m="chrome" />
            {Array.from({ length: big ? 4 : 5 }, (_, i) => (
              <Plate key={i} p={[x, y, back + 0.05 + i * 0.05]} axis="z" r={big ? 0.225 - col * 0.03 : 0.15 - col * 0.025} t={0.045} ring={i === 0} />
            ))}
          </group>
        )
      }))}
      <Box p={[0, H - 0.08, back + 0.03]} s={[0.4, 0.06, 0.01]} m="champagne" />
    </group>
  )
}

function BarHolder({ L, W, H }: ModelProps) {
  const back = -L / 2 + 0.03
  const bars = [0, 1, 2, 3, 4, 5]
  return (
    <group>
      <Box p={[0, 0.06, 0]} s={[W, 0.12, L - 0.04]} />
      <Box p={[0, H / 2, back]} s={[W, H, 0.04]} />
      {bars.map((i) => {
        const x = -W / 2 + 0.1 + i * ((W - 0.2) / 5)
        const ez = i === 4, camb = i === 5
        return (
          <group key={i}>
            <Tube a={[x, 0.12, 0.02]} b={[x, ez ? 1.3 : 2.2, 0.02]} r={0.014} m="chrome" />
            {camb && <Tube a={[x - 0.06, 1.0, 0.02]} b={[x, 1.2, 0.02]} r={0.014} m="chrome" />}
            <Tube a={[x, 0.12, 0.02]} b={[x, 0.55, 0.02]} r={0.025} m="chrome" />
          </group>
        )
      })}
      <Box p={[0, H - 0.1, back + 0.03]} s={[0.3, 0.05, 0.01]} m="champagne" />
    </group>
  )
}

function KbShelf({ L, W, H }: ModelProps) {
  const kgs = [4, 6, 8, 12, 16, 20, 24, 28, 32]
  return (
    <group>
      {[-1, 1].map((s) => <Beam key={s} a={[s * (W / 2 - 0.04), 0, 0]} b={[s * (W / 2 - 0.04), H, 0]} s={0.06} />)}
      {[0.08, 0.5].map((y, t) => <Box key={t} p={[0, y, 0]} s={[W - 0.04, 0.04, L - 0.06]} />)}
      {kgs.map((kg, i) => {
        const t = i < 5 ? 1 : 0
        const n = t === 1 ? i : i - 5
        const r = 0.07 + kg * 0.0024
        const x = -W / 2 + 0.18 + n * (t === 1 ? 0.26 : 0.32)
        const y = (t === 1 ? 0.52 : 0.1) + r
        return (
          <group key={kg} position={[x, y, 0]}>
            <Ball p={[0, 0, 0]} r={r} m={kg >= 24 ? 'frameViolet' : 'plate'} />
            <Ring p={[0, r * 0.9, 0]} r={r * 0.6} m="plate" rot={[0, 0, 0]} />
          </group>
        )
      })}
    </group>
  )
}

function WallBall({ L, W, H }: ModelProps) {
  return (
    <group>
      <Box p={[0, H / 2, -L / 2 + 0.03]} s={[W, H, 0.04]} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const col = i % 3, row = Math.floor(i / 3)
        return <Ball key={i} p={[-W / 2 + 0.18 + col * 0.32, 0.35 + row * 0.55, 0.0]} r={0.15} m={i === 5 ? 'frameViolet' : 'plate'} />
      })}
      {[0, 1].map((row) => <Box key={row} p={[0, 0.18 + row * 0.55, 0.05]} s={[W - 0.06, 0.04, 0.25]} />)}
    </group>
  )
}

function Accessories({ L, W, H }: ModelProps) {
  const back = -L / 2 + 0.02
  return (
    <group>
      <Box p={[0, H / 2 + 0.1, back]} s={[W, H, 0.03]} m="wood" />
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i}>
          <Tube a={[-W / 2 + 0.2 + i * 0.25, 1.55, back]} b={[-W / 2 + 0.2 + i * 0.25, 1.55, back + 0.12]} r={0.012} m="champagne" />
          <Ring p={[-W / 2 + 0.2 + i * 0.25, 1.3, back + 0.1]} r={0.22} m={i % 2 ? 'frameViolet' : 'plate'} rot={[0, 0, 0]} />
        </group>
      ))}
      {[0, 1, 2].map((i) => <Tube key={i} a={[-0.4 + i * 0.3, 0.05, back + 0.12]} b={[-0.4 + i * 0.3, 0.95, back + 0.12]} r={0.075} m={i === 1 ? 'padViolet' : 'padBlack'} />)}
    </group>
  )
}

function Cable({ L, W, H }: ModelProps) {
  const back = -L / 2 + 0.05
  return (
    <group>
      <Box p={[0, 0.04, 0]} s={[W, 0.08, L]} />
      <Beam a={[-W / 2 + 0.06, 0, back]} b={[-W / 2 + 0.06, H, back]} s={0.09} />
      <Beam a={[W / 2 - 0.06, 0, back]} b={[W / 2 - 0.06, H, back]} s={0.09} />
      <Beam a={[-W / 2 + 0.06, H, back]} b={[W / 2 - 0.06, H, back]} s={0.09} />
      <Stack p={[0, 0.07, back + 0.15]} w={0.3} d={0.12} h={1.6} />
      {/* colonne réglable avec chariot de poulie */}
      <Beam a={[0, 0.08, L / 2 - 0.12]} b={[0, H - 0.05, L / 2 - 0.12]} s={0.08} m="frameViolet" />
      {Array.from({ length: 20 }, (_, i) => <Box key={i} p={[0, 0.25 + i * 0.095, L / 2 - 0.075]} s={[0.02, 0.02, 0.004]} m="champagne" />)}
      <Box p={[0, 1.25, L / 2 - 0.05]} s={[0.16, 0.18, 0.1]} m="steel" />
      <Ring p={[0, 1.2, L / 2 + 0.01]} r={0.06} m="chrome" rot={[0, Math.PI / 2, 0]} />
      <Tube a={[0, 1.2, L / 2 + 0.02]} b={[0, 0.9, L / 2 + 0.03]} r={0.004} m="steel" />
      <Handle a={[-0.08, 0.9, L / 2 + 0.03]} b={[0.08, 0.9, L / 2 + 0.03]} />
      <Box p={[0, H - 0.15, back - 0.01]} s={[0.3, 0.06, 0.012]} m="champagne" />
    </group>
  )
}

// ───────────────────────── ERGOMÈTRES ─────────────────────────

function SkiErg({ L, W, H }: ModelProps) {
  const back = -L / 2 + 0.03
  return (
    <group>
      <Box p={[0, H / 2, back]} s={[0.16, H, 0.05]} m="frame" />
      <Box p={[0, H - 0.35, back + 0.15]} s={[0.36, 0.48, 0.28]} m="plastic" />
      <Ring p={[0, H - 0.35, back + 0.29]} r={0.16} m="champagne" />
      <Box p={[0, H - 0.68, back + 0.25]} s={[0.22, 0.16, 0.05]} m="screen" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[s * 0.1, H - 0.6, back + 0.3]} b={[s * 0.18, 1.35, L / 2 - 0.05]} r={0.004} m="steel" />
          <Tube a={[s * 0.18, 1.35, L / 2 - 0.05]} b={[s * 0.18, 1.2, L / 2 - 0.05]} r={0.02} m="rubberGrip" />
        </group>
      ))}
      <Box p={[0, 0.08, back + 0.12]} s={[0.5, 0.06, 0.24]} m="frame" />
    </group>
  )
}

function RowErg({ L, W, H, stored }: ModelProps) {
  const body = (
    <group>
      <Box p={[0, 0.32, -0.15]} s={[0.09, 0.05, L - 0.65]} m="steel" />
      <Beam a={[0, 0.05, -L / 2 + 0.12]} b={[0, 0.3, -L / 2 + 0.12]} s={0.06} />
      <Box p={[0, 0.04, -L / 2 + 0.12]} s={[W - 0.1, 0.04, 0.06]} />
      <Box p={[0, 0.48, L / 2 - 0.3]} s={[0.12, 0.5, 0.3]} m="plastic" />
      <mesh position={[0, 0.5, L / 2 - 0.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 0.26, 28]} />
        <meshStandardMaterial color="#202024" roughness={0.4} metalness={0.3} />
      </mesh>
      <Box p={[0, 0.03, L / 2 - 0.2]} s={[W, 0.05, 0.08]} />
      <Pad p={[0, 0.42, -0.1]} s={[0.3, 0.06, 0.3]} m="padBlack" />
      {[-1, 1].map((s) => <Box key={s} p={[s * 0.12, 0.3, L / 2 - 0.62]} s={[0.12, 0.03, 0.3]} r={[0.7, 0, 0]} m="plastic" />)}
      <Tube a={[0, 0.65, L / 2 - 0.4]} b={[0, 0.95, L / 2 - 0.75]} r={0.012} m="steel" />
      <Box p={[0, 0.97, L / 2 - 0.78]} s={[0.2, 0.16, 0.04]} m="screen" />
      <Handle a={[-0.25, 0.5, L / 2 - 0.45]} b={[0.25, 0.5, L / 2 - 0.45]} />
    </group>
  )
  if (stored) {
    // vertical : le rail se dresse (L = 0.9 au sol, hauteur H = 2.44)
    return <group position={[0, H / 2 + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><group position={[0, -0.4, 0]}>{body}</group></group>
  }
  return body
}

function BikeErg({ L, W }: ModelProps) {
  return (
    <group>
      <Box p={[0, 0.03, -L / 2 + 0.1]} s={[W, 0.05, 0.08]} />
      <Box p={[0, 0.03, L / 2 - 0.1]} s={[W, 0.05, 0.08]} />
      <Beam a={[0, 0.05, -L / 2 + 0.1]} b={[0, 0.05, L / 2 - 0.1]} s={0.07} />
      <mesh position={[0, 0.5, L / 2 - 0.28]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.26, 0.26, 0.24, 28]} />
        <meshStandardMaterial color="#202024" roughness={0.4} metalness={0.3} />
      </mesh>
      <Beam a={[0, 0.05, -0.1]} b={[0, 0.82, -0.3]} s={0.06} />
      <Pad p={[0, 0.86, -0.32]} s={[0.16, 0.06, 0.26]} m="padBlack" />
      <Beam a={[0, 0.5, L / 2 - 0.28]} b={[0, 1.05, L / 2 - 0.45]} s={0.05} />
      <Handle a={[-0.25, 1.05, L / 2 - 0.42]} b={[0.25, 1.05, L / 2 - 0.42]} />
      <Box p={[0, 1.1, L / 2 - 0.4]} s={[0.18, 0.13, 0.04]} m="screen" />
      <Ring p={[0, 0.5, L / 2 - 0.15]} r={0.2} m="champagne" rot={[0, Math.PI / 2, 0]} />
    </group>
  )
}

function EchoBike({ L, W }: ModelProps) {
  return (
    <group>
      <Box p={[0, 0.04, -L / 2 + 0.1]} s={[W, 0.06, 0.08]} />
      <Box p={[0, 0.04, L / 2 - 0.1]} s={[W, 0.06, 0.08]} />
      <Beam a={[0, 0.06, -L / 2 + 0.1]} b={[0, 0.06, L / 2 - 0.1]} s={0.08} />
      <mesh position={[0, 0.52, L / 2 - 0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.32, 0.32, 0.22, 32]} />
        <meshStandardMaterial color="#1b1b1e" roughness={0.6} metalness={0.4} wireframe={false} />
      </mesh>
      <Ring p={[0, 0.52, L / 2 - 0.3]} r={0.32} m="steel" rot={[0, Math.PI / 2, 0]} />
      <Beam a={[0, 0.06, -0.05]} b={[0, 0.85, -0.25]} s={0.07} />
      <Pad p={[0, 0.9, -0.28]} s={[0.22, 0.08, 0.28]} m="padBlack" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[s * 0.2, 0.45, 0.25]} b={[s * 0.24, 1.25, 0.02]} r={0.022} m="frame" />
          <Handle a={[s * 0.24, 1.25, 0.02]} b={[s * 0.24, 1.05, 0.0]} />
        </group>
      ))}
      <Box p={[0, 1.15, 0.2]} s={[0.2, 0.14, 0.05]} m="screen" />
    </group>
  )
}

function CurvedTreadmill({ L, W, H }: ModelProps) {
  // plateau incurvé (arc), longerons latéraux, montants et console à l'avant
  const n = 22
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * (W / 2 - 0.05), 0.3, 0]} s={[0.1, 0.42, L - 0.1]} m="frame" />
          <Box p={[s * (W / 2 - 0.05), 0.52, 0]} s={[0.11, 0.03, L - 0.12]} m="champagne" />
          <Beam a={[s * (W / 2 - 0.05), 0.5, L / 2 - 0.25]} b={[s * (W / 2 - 0.05), H - 0.2, L / 2 - 0.12]} s={0.06} />
          <Handle a={[s * (W / 2 - 0.05), 1.1, L / 2 - 0.22]} b={[s * (W / 2 - 0.05), 1.1, L / 2 - 0.7]} />
        </group>
      ))}
      {Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1) - 0.5
        const z = t * (L - 0.3)
        const y = 0.2 + 0.28 * (2 * t) * (2 * t)
        return <Box key={i} p={[0, y, z]} s={[W - 0.24, 0.03, (L - 0.3) / n - 0.008]} m="rubberGrip" />
      })}
      <Box p={[0, H - 0.18, L / 2 - 0.12]} s={[W - 0.1, 0.06, 0.08]} />
      <Box p={[0, H - 0.08, L / 2 - 0.14]} s={[0.28, 0.18, 0.05]} r={[-0.3, 0, 0]} m="screen" />
    </group>
  )
}

function StrengthErg({ L, W, stored }: ModelProps) {
  const body = (
    <group>
      <Box p={[0, 0.05, 0]} s={[W, 0.08, L - 0.05]} m="frame" />
      <Box p={[0, 0.1, -0.2]} s={[W - 0.1, 0.03, 0.7]} m="rubberGrip" />
      <mesh position={[0, 0.35, L / 2 - 0.22]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.22, 0.22, 0.25, 28]} />
        <meshStandardMaterial color="#202024" roughness={0.4} metalness={0.3} />
      </mesh>
      <Ring p={[0, 0.35, L / 2 - 0.22]} r={0.22} m="champagne" rot={[0, Math.PI / 2, 0]} />
      <Tube a={[0, 0.2, L / 2 - 0.45]} b={[0, 0.2, -0.1]} r={0.004} m="steel" />
      <Handle a={[-0.25, 0.2, -0.1]} b={[0.25, 0.2, -0.1]} />
      <Box p={[0, 0.62, L / 2 - 0.25]} s={[0.18, 0.13, 0.04]} m="screen" />
    </group>
  )
  if (stored) return <group position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>{body}</group>
  return body
}

function Sled({ L, W, H }: ModelProps) {
  return (
    <group>
      <Box p={[0, 0.28, 0]} s={[W - 0.06, 0.3, L - 0.25]} m="frameViolet" />
      <Box p={[0, 0.44, 0]} s={[W - 0.16, 0.02, L - 0.35]} m="champagne" />
      {[-1, 1].map((sx) => [-1, 1].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * (W / 2 - 0.05), 0.1, sz * (L / 2 - 0.18)]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.07, 24]} />
          <meshStandardMaterial color="#0c0c0d" roughness={0.8} />
        </mesh>
      )))}
      {[-1, 1].map((s) => <Tube key={s} a={[s * 0.25, 0.4, -L / 2 + 0.2]} b={[s * 0.25, H, -L / 2 + 0.25]} r={0.022} m="chrome" />)}
      <Handle a={[-0.25, H - 0.15, -L / 2 + 0.24]} b={[0.25, H - 0.15, -L / 2 + 0.24]} />
      <Box p={[0, 0.6, L / 2 - 0.15]} s={[0.25, 0.25, 0.12]} m="plastic" />
    </group>
  )
}

function SmartArm({ L, W, H, up }: ModelProps) {
  return (
    <group>
      <BaseRails L={L} W={W} />
      <Beam a={[-W / 2 + 0.08, 0.07, -L / 2 + 0.1]} b={[-W / 2 + 0.08, H, -L / 2 + 0.1]} s={0.08} />
      <Beam a={[W / 2 - 0.08, 0.07, -L / 2 + 0.1]} b={[W / 2 - 0.08, H, -L / 2 + 0.1]} s={0.08} />
      <Beam a={[-W / 2 + 0.08, H, -L / 2 + 0.1]} b={[W / 2 - 0.08, H, -L / 2 + 0.1]} s={0.08} />
      <Pad p={[0, 0.55, 0.25]} s={[0.4, 0.1, 0.38]} m={up} />
      <Pad p={[0, 0.9, 0.0]} s={[0.5, 0.35, 0.1]} r={[0.6, 0, 0]} m={up} />
      <Tube a={[-0.3, 1.0, -0.15]} b={[0.3, 1.0, -0.15]} r={0.045} m="champagne" />
      <Beam a={[0.3, 1.0, -0.15]} b={[0.3, 1.15, 0.3]} s={0.06} m="frameViolet" />
      <Handle a={[-0.2, 1.15, 0.3]} b={[0.3, 1.15, 0.3]} />
    </group>
  )
}

function ArmCurl({ L, W, up }: ModelProps) {
  return (
    <group>
      <BaseRails L={L} W={W} />
      <Stack p={[0, 0.07, -L / 2 + 0.15]} w={0.3} h={1.3} />
      <Beam a={[0, 0.07, 0.25]} b={[0, 0.5, 0.25]} s={0.1} />
      <Pad p={[0, 0.55, 0.3]} s={[0.42, 0.1, 0.38]} m={up} />
      <Pad p={[0, 0.95, -0.05]} s={[0.6, 0.1, 0.35]} r={[0.5, 0, 0]} m={up} />
      {[-1, 1].map((s) => <Beam key={s} a={[s * 0.3, 0.9, -0.25]} b={[s * 0.35, 1.25, 0.1]} s={0.06} m="frameViolet" />)}
      <Handle a={[-0.35, 1.25, 0.1]} b={[0.35, 1.25, 0.1]} />
    </group>
  )
}

export const MODELS: Record<ModelKind, (p: ModelProps) => JSX.Element> = {
  pendulum: Pendulum, legpress: LegPress, hipthrust: HipThrust, legext: LegExt, adductor: Adductor,
  nordic: Nordic, nordicmax: NordicMax, inclinepress: InclinePress, pecdelt: PecDelt, seatedrow: SeatedRow,
  pulldown: Pulldown, sealrow: SealRow, rack: Rack, bench: Bench, dips: Dips, dbrack: DbRack,
  platestorage: PlateStorage, barholder: BarHolder, kbshelf: KbShelf, wallball: WallBall,
  accessories: Accessories, cable: Cable, skierg: SkiErg, rowerg: RowErg, bikeerg: BikeErg,
  echobike: EchoBike, curvedtm: CurvedTreadmill, strengtherg: StrengthErg, sled: Sled,
  smartarm: SmartArm, armcurl: ArmCurl,
}
