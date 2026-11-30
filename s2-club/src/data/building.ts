/**
 * SOURCE UNIQUE DES DIMENSIONS ARCHITECTURALES — 1 unité = 1 mètre.
 *
 * Repère du plan (vue de dessus) :
 *   - origine (0,0) = angle intérieur nord-ouest (en haut à gauche du plan) ;
 *   - x vers la droite (largeur 16 m), z vers le bas du plan (longueur 17,28 m) ;
 *   - y vers le haut en 3D, sol fini du club à y = 0.
 * La bande des locaux annexes occupe le haut du plan (z 0 → 4), le plateau sportif le bas (z 4 → 17,28),
 * l'escalier est dans l'angle inférieur droit du plateau.
 *
 * Toute valeur marquée `hypothesis` est une hypothèse de travail modifiable, pas une donnée relevée.
 */

export interface RoomDef {
  id: string
  label: string
  /** Largeur d'axe en axe de cloison (m). */
  width: number
  kind: 'bureau' | 'formation' | 'vestiaire-f' | 'vestiaire-h' | 'pmr'
  /** Position de la porte : distance du bord gauche du local au bord gauche de la porte (m). */
  doorOffset: number
  doorWidth: number
  /** Fusion avec le local suivant (cloison supprimée). */
  mergeWithNext?: boolean
}

export interface BuildingParams {
  /** Largeur intérieure nominale (m). Donnée client. */
  width: number
  /** Longueur intérieure totale nominale (m). Donnée client. */
  length: number
  /** Profondeur de la bande des locaux annexes, cloison comprise (m). Donnée client. */
  annexDepth: number
  /** Hauteur sous plafond — NON CONFIRMÉE, provisoire 3,50 m. */
  ceilingHeight: number
  /** Épaisseur de dalle — hypothèse. */
  slabThickness: number
  /** Épaisseur des murs extérieurs, comptée hors dimensions intérieures — hypothèse. */
  exteriorWall: number
  /** Épaisseur des cloisons des locaux annexes — hypothèse (cloison 98/48 ou équivalent). */
  partition: number
  /** Épaisseur des parois vitrées du noyau d'escalier — hypothèse. */
  glazing: number
  /** Enveloppe de l'escalier (trémie + paliers), angle inférieur droit du plateau. Donnée client provisoire. */
  stair: { width: number; depth: number }
  /** Largeur de la circulation principale le long des locaux annexes — hypothèse. */
  corridorWidth: number
  rooms: RoomDef[]
}

export const DEFAULT_ROOMS: RoomDef[] = [
  { id: 'bureau', label: 'Bureau de direction', width: 3, kind: 'bureau', doorOffset: 1.9, doorWidth: 0.93 },
  { id: 'formation', label: 'Propulsion Academy', width: 3, kind: 'formation', doorOffset: 0.15, doorWidth: 0.93 },
  { id: 'vf', label: 'Vestiaire femmes', width: 3, kind: 'vestiaire-f', doorOffset: 0.15, doorWidth: 0.93 },
  { id: 'pmr1', label: 'Sanitaire PMR', width: 2, kind: 'pmr', doorOffset: 0.95, doorWidth: 0.93 },
  { id: 'vh', label: 'Vestiaire hommes', width: 3, kind: 'vestiaire-h', doorOffset: 0.15, doorWidth: 0.93 },
  { id: 'pmr2', label: 'Sanitaire PMR', width: 2, kind: 'pmr', doorOffset: 0.95, doorWidth: 0.93 },
]

/** Variante « formation 15 places » : bureau réduit, salle de formation élargie (hypothèse d'étude). */
export const ROOMS_FORMATION_XL: RoomDef[] = [
  { id: 'bureau', label: 'Bureau de direction', width: 2.2, kind: 'bureau', doorOffset: 1.15, doorWidth: 0.93 },
  { id: 'formation', label: 'Propulsion Academy', width: 5.2, kind: 'formation', doorOffset: 0.15, doorWidth: 0.93 },
  { id: 'vf', label: 'Vestiaire femmes', width: 2.6, kind: 'vestiaire-f', doorOffset: 0.15, doorWidth: 0.93 },
  { id: 'pmr1', label: 'Sanitaire PMR', width: 1.7, kind: 'pmr', doorOffset: 0.7, doorWidth: 0.93 },
  { id: 'vh', label: 'Vestiaire hommes', width: 2.6, kind: 'vestiaire-h', doorOffset: 0.15, doorWidth: 0.93 },
  { id: 'pmr2', label: 'Sanitaire PMR', width: 1.7, kind: 'pmr', doorOffset: 0.7, doorWidth: 0.93 },
]

export const DEFAULT_BUILDING: BuildingParams = {
  width: 16,
  length: 17.28,
  annexDepth: 4,
  ceilingHeight: 3.5,
  slabThickness: 0.3,
  exteriorWall: 0.3,
  partition: 0.1,
  glazing: 0.06,
  stair: { width: 5, depth: 1.8 },
  corridorWidth: 1.2,
  rooms: DEFAULT_ROOMS,
}

/** Registre des hypothèses affiché dans l'application. */
export const HYPOTHESES: { id: string; text: string }[] = [
  { id: 'H1', text: 'Hauteur sous plafond non confirmée : 3,50 m provisoires (paramètre modifiable).' },
  { id: 'H2', text: 'Murs extérieurs de 30 cm comptés hors dimensions intérieures (16 × 17,28 m conservés).' },
  { id: 'H3', text: 'Cloisons des locaux de 10 cm ; la cloison longue est prise dans la bande de 4 m (profondeur utile 3,90 m).' },
  { id: 'H4', text: "Aucune fenêtre, aucun poteau ni aucune ouverture structurelle n'est modélisé : aucune donnée fournie." },
  { id: 'H5', text: "Escalier à deux volées de 0,90 m (1 UP) et palier intermédiaire, inscrit dans l'enveloppe 5 × 1,80 m ; hauteur d'étage = plafond + dalle (3,80 m). À valider par un architecte : une largeur de 2 UP (1,40 m) peut être exigée selon l'effectif." },
  { id: 'H6', text: 'Noyau d’escalier fermé : paroi pleine au nord (support de rangements muraux), paroi en verre fumé à l’ouest avec la porte contrôlée (badge / QR code) ouvrant vers le plateau.' },
  { id: 'H7', text: 'Circulation principale de 1,20 m devant les portes des locaux annexes ; portes des locaux ouvrant vers l’intérieur des locaux.' },
  { id: 'H8', text: 'Dégagements autour des machines : hypothèses par machine (accès, chargement des disques, débattement, coach), inspirées de la zone libre de 0,60 m de l’ISO 20957-1 ; à valider avec les fournisseurs.' },
  { id: 'H9', text: 'Dimensions des équipements non fournies par le client : estimations à confirmer (signalées dans l’inventaire).' },
  { id: 'H10', text: 'Prix : estimations indicatives HT, non contractuelles, tant qu’aucun devis n’est saisi.' },
  { id: 'H11', text: 'Bâtiment extérieur (gabarit, bardage, porte du rez-de-chaussée) : représentation d’ambiance, non relevée.' },
]

export const REGULATORY_CHECKS: string[] = [
  'Capacité portante du plancher (charges d’exploitation, charges ponctuelles des machines et des racks)',
  'Vibrations et chocs (lâchers de charges, sled, tapis) — dalle au 1er étage',
  'Accessibilité PMR (cheminements, sanitaires, ascenseur ou dérogation)',
  'Évacuation : nombre et largeur des dégagements, effectif admissible',
  'Classement ERP (type X, catégorie selon effectif) et avis de la commission de sécurité',
  'Ventilation, renouvellement d’air et traitement thermique',
  'Nuisances acoustiques vis-à-vis du voisinage et du rez-de-chaussée',
  'Conditions d’exploitation autonome (accès par badge, vidéoprotection, alarme, procédure d’urgence)',
]
