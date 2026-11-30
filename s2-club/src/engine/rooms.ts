import type { Room } from './building'

/**
 * Estimation de capacité de la salle de formation (hypothèses modifiables) :
 *   - zone formateur / écran : 1,20 m le long du mur du fond ;
 *   - zone de débattement de la porte : rayon du vantail (+5 cm) ;
 *   - chaises à tablette : pas de 0,70 m, rangs tous les 0,90 m, allée de 0,60 m côté porte, chaise 0,60 × 0,60 m ;
 *   - variante tables : 0,60 m par place (tables de 1,20 × 0,50 m), rangs tous les 1,30 m.
 * Ce calcul est un ordre de grandeur, pas une jauge réglementaire (effectif ERP à faire valider).
 */
export interface Seat { x: number; z: number }

export function formationSeats(room: Room, layout: 'tablettes' | 'tables', doorX0: number, doorX1: number): Seat[] {
  const r = room.useful
  const seats: Seat[] = []
  const trainer = 1.2
  const aisle = 0.6
  const pitchX = layout === 'tablettes' ? 0.7 : 0.6
  const pitchZ = layout === 'tablettes' ? 0.9 : 1.3
  // débattement du vantail ouvrant vers l'intérieur (rayon = largeur de porte)
  const doorZone = { x0: doorX0 - 0.05, x1: doorX1 + 0.05, z0: r.z1 - (doorX1 - doorX0) - 0.05, z1: r.z1 }
  const doorOnLeft = (doorX0 + doorX1) / 2 < (r.x0 + r.x1) / 2
  // allée de desserte côté porte, 0,20 m contre le mur opposé
  const xs0 = r.x0 + (doorOnLeft ? aisle : 0.2), xs1 = r.x1 - (doorOnLeft ? 0.2 : aisle)
  for (let z = r.z0 + trainer + pitchZ / 2; z + 0.3 <= r.z1; z += pitchZ) {
    for (let x = xs0 + pitchX / 2; x + pitchX / 2 <= xs1 + 1e-6; x += pitchX) {
      const inDoor = x + 0.3 > doorZone.x0 && x - 0.3 < doorZone.x1 && z + 0.3 > doorZone.z0
      if (!inDoor) seats.push({ x, z })
    }
  }
  return seats
}
