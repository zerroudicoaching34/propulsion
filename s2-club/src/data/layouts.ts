import type { Configuration, PlacedItem, ZoneRect } from '../engine/analysis'
import { reserve, zoneAt } from './place'

/**
 * CONFIGURATIONS D'IMPLANTATION INTÉGRÉES.
 * Positions exprimées par le coin haut-gauche de la zone opérationnelle (voir place.ts),
 * converties en coordonnées de centre. Toutes les coordonnées sont modifiables dans l'éditeur.
 */

const SPINE: ZoneRect = {
  id: 'spine', label: 'Circulation entrée → vestiaires', kind: 'circulation',
  rect: { x0: 9.74, z0: 5.2, x1: 10.94, z1: 15.18 },
}

/** Équipements muraux et périphériques communs aux trois configurations. */
function perimeter(opts: { racksFolded?: boolean } = {}): PlacedItem[] {
  const rs = opts.racksFolded ? 'stored' : 'deployed'
  return [
    // Mur ouest (avant vers l'est)
    zoneAt('accessories#1', 'accessories', 270, 0, 5.2),
    zoneAt('dips#1', 'dips', 270, 0, 6.9),
    zoneAt('rack#1', 'rack', 270, 0, 8.4, rs),
    zoneAt('rack#2', 'rack', 270, 0, 11.55, rs),
    zoneAt('cable#2', 'cable', 270, 0, 15.33),
    // Mur sud (avant vers le nord)
    zoneAt('dbrack#1', 'dbrack', 180, 2.8, 15.53),
    zoneAt('dbrack#2', 'dbrack', 180, 5.9, 15.53),
    // Paroi pleine du noyau d'escalier (avant vers le nord)
    zoneAt('platestorage#1', 'platestorage', 180, 10.94, 14.17),
    zoneAt('platestorage#2', 'platestorage', 180, 13.14, 14.17),
    // Mur est (avant vers l'ouest)
    zoneAt('cable#1', 'cable', 90, 13.2, 5.2),
    zoneAt('skierg#1', 'skierg', 90, 14.25, 7.15),
    zoneAt('kbshelf#1', 'kbshelf', 90, 14.75, 8.55),
    zoneAt('wallballrack#1', 'wallballrack', 90, 14.9, 10.35),
    zoneAt('barholder#1', 'barholder', 90, 15.05, 11.65),
  ]
}

const options = (): PlacedItem[] => [
  zoneAt('keiser-runner#1', 'keiser-runner', 180, 12.68, 8.55, 'deployed', false),
  zoneAt('prime-smartarm#1', 'prime-smartarm', 270, 0, 8.4, 'deployed', false),
  zoneAt('panatta-dual#1', 'panatta-dual', 0, 7.62, 8.2, 'deployed', false),
  zoneAt('shogun-nordexmax#1', 'shogun-nordexmax', 0, 3.0, 9.3, 'deployed', false),
]

/** Îlot ouest : deux colonnes de machines face à face (allée centrale partagée). */
function westIsland(): PlacedItem[] {
  return [
    // Colonne gauche — dos aux racks, avant vers l'est
    zoneAt('prime-xp139#1', 'prime-xp139', 270, 2.9, 5.2),
    zoneAt('newtech-hipthrust#1', 'newtech-hipthrust', 270, 2.9, 7.6),
    zoneAt('watson-legpress#1', 'watson-legpress', 270, 2.9, 10.425),
    zoneAt('prime-h126#1', 'prime-h126', 270, 2.9, 12.995),
    // Colonne droite — dos à la circulation entrée → vestiaires, avant vers l'ouest
    zoneAt('prime-h115#1', 'prime-h115', 90, 6.96, 5.2),
    zoneAt('prime-p127#1', 'prime-p127', 90, 6.43, 7.6),
    zoneAt('prime-row#1', 'prime-row', 90, 7.04, 9.92),
    zoneAt('prime-p120#1', 'prime-p120', 90, 6.66, 12.54),
  ]
}

export const CONFIG_A: Configuration = {
  id: 'A', short: 'A', builtin: true,
  name: 'Coaching privé',
  description: 'Quatre coachs et quatre clients : toutes les machines guidées en service, ergomètres principaux en place, équipements mobiles rangés. La 2ᵉ H-115 ne trouve pas de place sans superposer les dégagements.',
  zones: [SPINE],
  items: [
    ...perimeter(),
    ...westIsland(),
    zoneAt('prime-h129#1', 'prime-h129', 90, 10.94, 5.2),
    zoneAt('curvedtm#1', 'curvedtm', 180, 10.94, 7.6),
    zoneAt('curvedtm#2', 'curvedtm', 180, 12.68, 8.55),
    zoneAt('echobike#1', 'echobike', 90, 10.94, 12.52),
    zoneAt('bikeerg#1', 'bikeerg', 90, 13.4, 12.67),
    zoneAt('sled#1', 'sled', 90, 12.75, 7.62),
    zoneAt('rowerg#1', 'rowerg', 90, 10.94, 11.72, 'stored'),
    zoneAt('strengtherg#1', 'strengtherg', 0, 1.0, 5.25, 'stored'),
    zoneAt('shogun-nordex#1', 'shogun-nordex', 90, 9.05, 16.5, 'stored'),
    zoneAt('sealrow#1', 'sealrow', 90, 5.8, 13.1, 'stored'),
    zoneAt('fid-bench#1', 'fid-bench', 0, 0, 14.75, 'stored'),
    zoneAt('fid-bench#2', 'fid-bench', 0, 0.75, 14.75, 'stored'),
    reserve('prime-h115#2', 'prime-h115'),
    ...options(),
  ],
}

export const CONFIG_B: Configuration = {
  id: 'B', short: 'B', builtin: true,
  name: 'Private Members Club',
  description: 'Huit membres autonomes : bancs FID installés dans les racks (développé couché / incliné), NORD-EX en service, un poste par membre réparti entre les labs. Même limite de surface que A pour la 2ᵉ H-115.',
  zones: [SPINE],
  items: [
    ...perimeter(),
    ...westIsland(),
    zoneAt('prime-h129#1', 'prime-h129', 90, 10.94, 5.2),
    zoneAt('curvedtm#1', 'curvedtm', 180, 10.94, 7.6),
    zoneAt('curvedtm#2', 'curvedtm', 180, 12.68, 8.55),
    zoneAt('echobike#1', 'echobike', 90, 10.94, 12.52),
    zoneAt('bikeerg#1', 'bikeerg', 90, 13.4, 12.67),
    zoneAt('sled#1', 'sled', 90, 12.75, 7.62),
    zoneAt('rowerg#1', 'rowerg', 90, 10.94, 11.72, 'stored'),
    zoneAt('strengtherg#1', 'strengtherg', 0, 1.0, 5.25, 'stored'),
    zoneAt('shogun-nordex#1', 'shogun-nordex', 0, 1.06, 6.1),
    zoneAt('sealrow#1', 'sealrow', 90, 5.8, 13.1, 'stored'),
    { ...zoneAt('fid-bench#1', 'fid-bench', 270, 0.75, 8.65), host: 'rack#1' },
    { ...zoneAt('fid-bench#2', 'fid-bench', 270, 0.75, 11.8), host: 'rack#2' },
    reserve('prime-h115#2', 'prime-h115'),
    ...options(),
  ],
}

export const CONFIG_C: Configuration = {
  id: 'C', short: 'C', builtin: true,
  name: 'Performance & formation',
  description: 'Groupes et formation pratique : racks repliés, ergomètres mobiles, bancs, NORD-EX, rowing planche et sled rangés contre les murs ; trajectoire temporaire du sled tracée dans l’allée libérée. Les machines guidées restent en place.',
  zones: [
    SPINE,
    { id: 'sled-lane', label: 'Trajectoire temporaire du sled (non permanente)', kind: 'activity', rect: { x0: 0.75, z0: 8.5, x1: 2.85, z1: 14.6 } },
  ],
  items: [
    ...perimeter({ racksFolded: true }),
    ...westIsland(),
    zoneAt('prime-h129#1', 'prime-h129', 90, 10.94, 5.2),
    zoneAt('curvedtm#1', 'curvedtm', 180, 10.94, 7.6),
    zoneAt('curvedtm#2', 'curvedtm', 180, 12.68, 8.55),
    zoneAt('echobike#1', 'echobike', 90, 10.94, 12.52),
    zoneAt('bikeerg#1', 'bikeerg', 90, 13.4, 12.67),
    zoneAt('sled#1', 'sled', 90, 12.75, 7.62),
    zoneAt('rowerg#1', 'rowerg', 90, 10.94, 11.72, 'stored'),
    zoneAt('strengtherg#1', 'strengtherg', 0, 1.0, 5.25, 'stored'),
    zoneAt('shogun-nordex#1', 'shogun-nordex', 90, 9.05, 16.5, 'stored'),
    zoneAt('sealrow#1', 'sealrow', 90, 5.8, 13.1, 'stored'),
    zoneAt('fid-bench#1', 'fid-bench', 0, 0, 14.75, 'stored'),
    zoneAt('fid-bench#2', 'fid-bench', 0, 0.75, 14.75, 'stored'),
    reserve('prime-h115#2', 'prime-h115'),
    ...options(),
  ],
}

export const BUILTIN_CONFIGS: Configuration[] = [CONFIG_A, CONFIG_B, CONFIG_C]
