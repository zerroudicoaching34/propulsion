/**
 * CATALOGUE DES ÉQUIPEMENTS — source unique des dimensions, dégagements, prix et statuts.
 *
 * Repère local d'un équipement (vue de dessus) :
 *   - L (longueur) le long de l'axe local z, W (largeur) le long de l'axe local x, centrés sur l'origine ;
 *   - « avant » = +z local = côté d'accès de l'utilisateur (là où il s'installe ou se tient).
 * Les dégagements (clearance) s'ajoutent à l'empreinte, côté par côté, dans ce repère.
 *
 * dimsSource :
 *   - 'client'      : dimension fournie par Smart & Strong (fiche constructeur relevée par le client) ;
 *   - 'estimation'  : approximation à confirmer auprès du fournisseur.
 * Prix : estimations indicatives HT en euros (priceStatus 'estimé') tant qu'un devis n'est pas saisi.
 */

export type Category =
  | 'lower' | 'chest' | 'back' | 'arms' | 'free' | 'cables' | 'cardio' | 'prep' | 'storage'

export const CATEGORY_LABEL: Record<Category, string> = {
  lower: 'S² Lower Body Lab',
  chest: 'S² Chest Lab',
  back: 'S² Back Lab',
  arms: 'Bras (option)',
  free: 'Charges libres',
  cables: 'Poulies',
  cardio: 'Ergomètres',
  prep: 'Préparation physique',
  storage: 'Rangements',
}

export type ModelKind =
  | 'pendulum' | 'legpress' | 'hipthrust' | 'legext' | 'adductor' | 'nordic' | 'nordicmax'
  | 'inclinepress' | 'pecdelt' | 'seatedrow' | 'pulldown' | 'sealrow'
  | 'rack' | 'bench' | 'dips' | 'dbrack' | 'platestorage' | 'barholder' | 'kbshelf' | 'wallball' | 'accessories'
  | 'cable' | 'skierg' | 'rowerg' | 'bikeerg' | 'echobike' | 'curvedtm' | 'strengtherg' | 'sled'
  | 'smartarm' | 'armcurl'

export interface Clearance { front: number; back: number; left: number; right: number }

export interface SubItem { label: string; qty: number; unitPrice: number }

export interface EquipDef {
  id: string
  name: string
  brand: string
  ref: string
  category: Category
  model: ModelKind
  /** Longueur (axe local z), largeur (axe local x), hauteur, en mètres. */
  L: number
  W: number
  H: number
  dimsSource: 'client' | 'estimation'
  weightKg: number
  weightSource: 'estimation'
  price: number
  priceStatus: 'estimé' | 'devis'
  status: 'validée' | 'optionnelle' | 'à confirmer'
  url?: string
  clearance: Clearance
  /** Empreinte et dégagement en position rangée (équipement mobile ou rabattable). */
  stored?: { L: number; W: number; H: number; clearance: Clearance; label: string }
  /** Nombre de postes de travail simultanés. */
  stations: number
  mobile: boolean
  wallMounted: boolean
  /** Équipement de la bibliothèque optionnelle, désactivé par défaut. */
  optional?: boolean
  contents?: SubItem[]
  notes?: string
  /** Libellé court (plan 2D). */
  short?: string
  /** Variante de sellerie. */
  upholstery?: 'black' | 'violet'
}

const c = (front: number, back: number, left: number, right: number): Clearance => ({ front, back, left, right })

export const CATALOG: EquipDef[] = [
  // ───────────── A. S² LOWER BODY LAB ─────────────
  {
    id: 'prime-xp139', short: 'Pendulum Squat', name: 'Pendulum Squat', brand: 'PRIME Fitness', ref: 'XP-139', category: 'lower', model: 'pendulum',
    L: 2.82, W: 1.2, H: 1.95, dimsSource: 'client', weightKg: 450, weightSource: 'estimation',
    price: 9500, priceStatus: 'estimé', status: 'validée', url: 'https://www.primefitnessusa.com',
    clearance: c(0.8, 0.4, 0.6, 0.6), stations: 1, mobile: false, wallMounted: false, upholstery: 'violet',
    notes: 'Chargement des disques à l’arrière et sur les côtés ; débattement du bras pendulaire inclus dans l’empreinte.',
  },
  {
    id: 'watson-legpress', short: 'Leg Press', name: 'Animal Leg Press', brand: 'Watson Gym Equipment', ref: 'Animal Leg Press', category: 'lower', model: 'legpress',
    L: 2.5, W: 1.37, H: 1.6, dimsSource: 'client', weightKg: 420, weightSource: 'estimation',
    price: 8800, priceStatus: 'estimé', status: 'validée', url: 'https://www.watsongym.co.uk',
    clearance: c(0.8, 0.4, 0.6, 0.6), stations: 1, mobile: false, wallMounted: false, upholstery: 'black',
  },
  {
    id: 'newtech-hipthrust', short: 'Hip Thrust', name: 'Torture Rotary Hip Thrust', brand: 'Newtech', ref: 'Torture Rotary Hip Thrust', category: 'lower', model: 'hipthrust',
    L: 1.955, W: 1.625, H: 1.2, dimsSource: 'client', weightKg: 260, weightSource: 'estimation',
    price: 6200, priceStatus: 'estimé', status: 'validée',
    clearance: c(0.8, 0.3, 0.6, 0.6), stations: 1, mobile: false, wallMounted: false, upholstery: 'violet',
  },
  {
    id: 'prime-h115', short: 'H-115 Ext/Curl', name: 'Hybrid Leg Extension / Leg Curl', brand: 'PRIME Fitness', ref: 'H-115', category: 'lower', model: 'legext',
    L: 1.68, W: 1.14, H: 1.6, dimsSource: 'client', weightKg: 330, weightSource: 'estimation',
    price: 9800, priceStatus: 'estimé', status: 'validée', url: 'https://www.primefitnessusa.com',
    clearance: c(0.8, 0.3, 0.45, 0.45), stations: 1, mobile: false, wallMounted: false, upholstery: 'black',
    notes: 'Quantité 2. Accès à la pile de charges sur le côté.',
  },
  {
    id: 'prime-h126', short: 'H-126 Add/Abd', name: 'Hybrid Inner / Outer Thigh', brand: 'PRIME Fitness', ref: 'H-126', category: 'lower', model: 'adductor',
    L: 1.78, W: 1.5, H: 1.6, dimsSource: 'client', weightKg: 320, weightSource: 'estimation',
    price: 9200, priceStatus: 'estimé', status: 'validée', url: 'https://www.primefitnessusa.com',
    clearance: c(0.8, 0.3, 0.45, 0.45), stations: 1, mobile: false, wallMounted: false, upholstery: 'violet',
  },
  {
    id: 'shogun-nordex', short: 'NORD-EX', name: 'NORD-EX classique', brand: 'Shogun', ref: 'NORD-EX', category: 'lower', model: 'nordic',
    L: 1.045, W: 0.644, H: 0.55, dimsSource: 'client', weightKg: 45, weightSource: 'estimation',
    price: 950, priceStatus: 'estimé', status: 'validée',
    clearance: c(1.3, 0.3, 0.45, 0.45), stations: 1, mobile: true, wallMounted: false,
    stored: { L: 0.55, W: 0.644, H: 1.05, clearance: c(0.1, 0, 0.05, 0.05), label: 'rangé debout contre un mur' },
    notes: 'Avant = côté de la chute contrôlée (1,30 m pour la réception sur les mains).',
  },
  // ───────────── B. S² CHEST LAB ─────────────
  {
    id: 'prime-p120', short: 'P-120 Incline', name: 'Plate Loaded Incline Press', brand: 'PRIME Fitness', ref: 'P-120', category: 'chest', model: 'inclinepress',
    L: 1.88, W: 1.78, H: 1.75, dimsSource: 'client', weightKg: 240, weightSource: 'estimation',
    price: 6900, priceStatus: 'estimé', status: 'validée', url: 'https://www.primefitnessusa.com',
    clearance: c(0.8, 0.4, 0.6, 0.6), stations: 1, mobile: false, wallMounted: false, upholstery: 'violet',
  },
  {
    id: 'prime-h129', short: 'H-129 Pec/Delt', name: 'Hybrid Pec / Rear Delt', brand: 'PRIME Fitness', ref: 'H-129', category: 'chest', model: 'pecdelt',
    L: 0.94, W: 1.5, H: 2.0, dimsSource: 'client', weightKg: 300, weightSource: 'estimation',
    price: 9600, priceStatus: 'estimé', status: 'validée', url: 'https://www.primefitnessusa.com',
    clearance: c(0.9, 0.6, 0.45, 0.45), stations: 1, mobile: false, wallMounted: false, upholstery: 'black',
    notes: 'Double fonction : pectoraux (assis face à l’avant) et deltoïdes postérieurs (face au dossier).',
  },
  // ───────────── C. S² BACK LAB ─────────────
  {
    id: 'prime-row', short: 'Seated Row', name: 'Plate Loaded Seated Row', brand: 'PRIME Fitness', ref: 'Plate Loaded Seated Row', category: 'back', model: 'seatedrow',
    L: 1.5, W: 1.42, H: 1.6, dimsSource: 'client', weightKg: 220, weightSource: 'estimation',
    price: 6500, priceStatus: 'estimé', status: 'validée', url: 'https://www.primefitnessusa.com',
    clearance: c(0.8, 0.4, 0.6, 0.6), stations: 1, mobile: false, wallMounted: false, upholstery: 'black',
  },
  {
    id: 'prime-p127', short: 'P-127 Pulldown', name: 'Plate Loaded Pulldown', brand: 'PRIME Fitness', ref: 'P-127', category: 'back', model: 'pulldown',
    L: 2.11, W: 1.12, H: 2.3, dimsSource: 'client', weightKg: 260, weightSource: 'estimation',
    price: 7200, priceStatus: 'estimé', status: 'validée', url: 'https://www.primefitnessusa.com',
    clearance: c(0.8, 0.4, 0.6, 0.6), stations: 1, mobile: false, wallMounted: false, upholstery: 'violet',
  },
  {
    id: 'sealrow', short: 'Seal Row', name: 'Banc de rowing planche (Seal Row)', brand: 'À sélectionner', ref: 'Modèle non choisi', category: 'back', model: 'sealrow',
    L: 2.0, W: 0.75, H: 1.0, dimsSource: 'estimation', weightKg: 70, weightSource: 'estimation',
    price: 1100, priceStatus: 'estimé', status: 'à confirmer',
    clearance: c(0.5, 0.5, 0.8, 0.8), stations: 1, mobile: true, wallMounted: false,
    stored: { L: 0.75, W: 2.0, H: 1.0, clearance: c(0.1, 0, 0.1, 0.1), label: 'rangé contre un mur, sur ses roues' },
    notes: 'Dimensions provisoires (modèle non sélectionné). Utilisé avec la barre cambrée ; dégagement latéral pour la barre.',
  },
  // ───────────── CHARGES LIBRES ─────────────
  {
    id: 'rack', short: 'Rack', name: 'Rack compact rabattable', brand: 'À sélectionner', ref: 'Rack mural rabattable avec barre de traction et bras de dips', category: 'free', model: 'rack',
    L: 1.25, W: 1.35, H: 2.4, dimsSource: 'estimation', weightKg: 130, weightSource: 'estimation',
    price: 2200, priceStatus: 'estimé', status: 'à confirmer',
    clearance: c(1.6, 0.05, 0.9, 0.9), stations: 1, mobile: false, wallMounted: true,
    stored: { L: 0.3, W: 1.35, H: 2.4, clearance: c(0.3, 0.05, 0.1, 0.1), label: 'replié contre le mur' },
    notes: 'Quantité 2. Squat, développé couché (avec banc FID), développé militaire, tractions, dips (bras amovibles), élastiques. Dégagement latéral : barre olympique de 2,20 m et chargement.',
  },
  {
    id: 'fid-bench', short: 'Banc FID', name: 'Banc FID réglable', brand: 'À sélectionner', ref: 'Banc incliné / décliné', category: 'free', model: 'bench',
    L: 1.35, W: 0.65, H: 0.45, dimsSource: 'estimation', weightKg: 45, weightSource: 'estimation',
    price: 750, priceStatus: 'estimé', status: 'validée',
    clearance: c(0.5, 0.5, 0.6, 0.6), stations: 1, mobile: true, wallMounted: false,
    stored: { L: 0.45, W: 0.65, H: 1.35, clearance: c(0.1, 0, 0.05, 0.05), label: 'rangé debout' },
    notes: 'Quantité 2.',
  },
  {
    id: 'dips', short: 'Dips', name: 'Station de dips murale', brand: 'À sélectionner', ref: 'Barres parallèles murales', category: 'free', model: 'dips',
    L: 0.6, W: 0.7, H: 1.45, dimsSource: 'estimation', weightKg: 25, weightSource: 'estimation',
    price: 450, priceStatus: 'estimé', status: 'validée',
    clearance: c(0.9, 0, 0.4, 0.4), stations: 1, mobile: false, wallMounted: true,
  },
  {
    id: 'dbrack', short: 'Haltères', name: 'Rangement mural d’haltères', brand: 'À sélectionner', ref: 'Rack 2 niveaux', category: 'free', model: 'dbrack',
    L: 0.75, W: 2.5, H: 0.9, dimsSource: 'estimation', weightKg: 90, weightSource: 'estimation',
    price: 900, priceStatus: 'estimé', status: 'validée',
    clearance: c(1.0, 0, 0.3, 0.3), stations: 2, mobile: false, wallMounted: true,
    notes: 'Quantité 2 : haltères de 2 à 50 kg (22 paires) répartis sur deux racks.',
  },
  {
    id: 'platestorage', short: 'Disques', name: 'Rangement mural de disques', brand: 'À sélectionner', ref: 'Support mural 6 axes', category: 'free', model: 'platestorage',
    L: 0.45, W: 1.8, H: 1.6, dimsSource: 'estimation', weightKg: 40, weightSource: 'estimation',
    price: 380, priceStatus: 'estimé', status: 'validée',
    clearance: c(0.8, 0, 0.2, 0.2), stations: 0, mobile: false, wallMounted: true,
    notes: 'Quantité 2 : environ 500 à 600 kg de disques, hors disques laissés sur les machines.',
  },
  {
    id: 'barholder', short: 'Barres', name: 'Support vertical de barres', brand: 'À sélectionner', ref: '6 barres', category: 'free', model: 'barholder',
    L: 0.35, W: 0.9, H: 1.2, dimsSource: 'estimation', weightKg: 20, weightSource: 'estimation',
    price: 250, priceStatus: 'estimé', status: 'validée',
    clearance: c(0.6, 0, 0.2, 0.2), stations: 0, mobile: false, wallMounted: true,
  },
  {
    id: 'kbshelf', short: 'Kettlebells', name: 'Étagère kettlebells', brand: 'À sélectionner', ref: '2 niveaux', category: 'prep', model: 'kbshelf',
    L: 0.45, W: 1.4, H: 0.8, dimsSource: 'estimation', weightKg: 30, weightSource: 'estimation',
    price: 300, priceStatus: 'estimé', status: 'validée',
    clearance: c(0.8, 0, 0.2, 0.2), stations: 0, mobile: false, wallMounted: true,
  },
  {
    id: 'wallballrack', short: 'Wall balls', name: 'Rangement wall balls', brand: 'À sélectionner', ref: 'Mural', category: 'prep', model: 'wallball',
    L: 0.4, W: 1.0, H: 1.6, dimsSource: 'estimation', weightKg: 15, weightSource: 'estimation',
    price: 200, priceStatus: 'estimé', status: 'validée',
    clearance: c(0.7, 0, 0.15, 0.15), stations: 0, mobile: false, wallMounted: true,
  },
  {
    id: 'accessories', short: 'Accessoires', name: 'Mur accessoires & mobilité', brand: 'À sélectionner', ref: 'Panneau mural', category: 'prep', model: 'accessories',
    L: 0.25, W: 1.4, H: 1.8, dimsSource: 'estimation', weightKg: 25, weightSource: 'estimation',
    price: 350, priceStatus: 'estimé', status: 'validée',
    clearance: c(0.6, 0, 0.15, 0.15), stations: 0, mobile: false, wallMounted: true,
    notes: 'Élastiques, foam rollers, tapis, sangles.',
  },
  // ───────────── POULIES ─────────────
  {
    id: 'cable', short: 'Poulie', name: 'Station de poulie compacte', brand: 'À sélectionner', ref: 'Poulie murale réglable, pile sélectorisée', category: 'cables', model: 'cable',
    L: 0.75, W: 1.15, H: 2.25, dimsSource: 'estimation', weightKg: 260, weightSource: 'estimation',
    price: 4800, priceStatus: 'estimé', status: 'à confirmer',
    clearance: c(2.0, 0.05, 0.4, 0.4), stations: 1, mobile: false, wallMounted: true,
    notes: 'Quantité 2, dans deux angles opposés du plateau. Zone avant de 2 m pour les tirages et rotations.',
  },
  // ───────────── ERGOMÈTRES ─────────────
  {
    id: 'skierg', short: 'SkiErg', name: 'SkiErg mural', brand: 'Concept2', ref: 'SkiErg (fixation murale)', category: 'cardio', model: 'skierg',
    L: 0.45, W: 0.6, H: 2.15, dimsSource: 'estimation', weightKg: 25, weightSource: 'estimation',
    price: 1150, priceStatus: 'estimé', status: 'validée', url: 'https://www.concept2.com',
    clearance: c(1.3, 0, 0.4, 0.4), stations: 1, mobile: false, wallMounted: true,
  },
  {
    id: 'rowerg', short: 'RowErg', name: 'RowErg', brand: 'Concept2', ref: 'RowErg (pieds standards)', category: 'cardio', model: 'rowerg',
    L: 2.44, W: 0.61, H: 0.9, dimsSource: 'estimation', weightKg: 26, weightSource: 'estimation',
    price: 1150, priceStatus: 'estimé', status: 'validée', url: 'https://www.concept2.com',
    clearance: c(0.2, 0.75, 0.45, 0.45), stations: 1, mobile: true, wallMounted: false,
    stored: { L: 0.9, W: 0.61, H: 2.44, clearance: c(0.1, 0.05, 0.1, 0.1), label: 'rangement vertical (à sécuriser selon le fabricant)' },
    notes: 'Avant = volant d’inertie. Rangement vertical : vérifier la compatibilité et la fixation recommandées par Concept2.',
  },
  {
    id: 'bikeerg', short: 'BikeErg', name: 'BikeErg', brand: 'Concept2', ref: 'BikeErg', category: 'cardio', model: 'bikeerg',
    L: 1.22, W: 0.61, H: 1.1, dimsSource: 'estimation', weightKg: 31, weightSource: 'estimation',
    price: 1250, priceStatus: 'estimé', status: 'validée', url: 'https://www.concept2.com',
    clearance: c(0.4, 0.6, 0.45, 0.45), stations: 1, mobile: true, wallMounted: false,
  },
  {
    id: 'echobike', short: 'Echo Bike', name: 'Echo Bike', brand: 'Rogue', ref: 'Echo Bike', category: 'cardio', model: 'echobike',
    L: 1.51, W: 0.75, H: 1.3, dimsSource: 'estimation', weightKg: 57, weightSource: 'estimation',
    price: 1100, priceStatus: 'estimé', status: 'validée', url: 'https://www.roguefitness.com',
    clearance: c(0.4, 0.6, 0.45, 0.45), stations: 1, mobile: true, wallMounted: false,
  },
  {
    id: 'curvedtm', short: 'Tapis incurvé', name: 'Tapis incurvé à résistance variable', brand: 'À sélectionner', ref: 'Tapis courbe non motorisé', category: 'cardio', model: 'curvedtm',
    L: 1.82, W: 0.84, H: 1.65, dimsSource: 'estimation', weightKg: 140, weightSource: 'estimation',
    price: 5900, priceStatus: 'estimé', status: 'à confirmer',
    clearance: c(0.3, 2.0, 0.45, 0.45), stations: 1, mobile: false, wallMounted: false,
    notes: 'Quantité 2. Zone de sécurité arrière de 2 m × largeur du tapis (référence ISO 20957-6 pour les tapis).',
  },
  {
    id: 'strengtherg', short: 'StrengthErg', name: 'StrengthErg', brand: 'Concept2', ref: 'StrengthErg', category: 'cardio', model: 'strengtherg',
    L: 1.83, W: 0.61, H: 0.75, dimsSource: 'estimation', weightKg: 35, weightSource: 'estimation',
    price: 1600, priceStatus: 'estimé', status: 'validée', url: 'https://www.concept2.com',
    clearance: c(0.3, 0.8, 0.45, 0.45), stations: 1, mobile: true, wallMounted: false,
    stored: { L: 0.75, W: 0.61, H: 1.83, clearance: c(0.1, 0.05, 0.1, 0.1), label: 'rangé debout (à vérifier selon le fabricant)' },
    notes: 'Dimensions à confirmer.',
  },
  {
    id: 'sled', short: 'Sled', name: 'Sled à roues magnétique', brand: 'Torque Fitness', ref: 'TANK M1 (type)', category: 'prep', model: 'sled',
    L: 1.05, W: 0.7, H: 1.0, dimsSource: 'estimation', weightKg: 75, weightSource: 'estimation',
    price: 1900, priceStatus: 'estimé', status: 'validée', url: 'https://www.torquefitness.com',
    clearance: c(0.1, 0.1, 0.1, 0.1), stations: 0, mobile: true, wallMounted: false,
    notes: 'Rangé contre un mur. Utilisation sur une trajectoire temporaire dans la zone centrale (pas de piste permanente).',
  },
  // ───────────── BIBLIOTHÈQUE OPTIONNELLE (désactivée par défaut) ─────────────
  {
    id: 'keiser-runner', short: 'Keiser A400', name: 'Runner pneumatique', brand: 'Keiser', ref: 'A400 Runner', category: 'cardio', model: 'curvedtm',
    L: 1.95, W: 0.85, H: 1.6, dimsSource: 'estimation', weightKg: 150, weightSource: 'estimation',
    price: 9000, priceStatus: 'estimé', status: 'optionnelle', optional: true, url: 'https://www.keiser.com',
    clearance: c(0.3, 2.0, 0.45, 0.45), stations: 1, mobile: false, wallMounted: false,
  },
  {
    id: 'prime-smartarm', short: 'Smart Arm', name: 'Prodigy Smart Arm + accessoires curl / triceps', brand: 'PRIME Fitness', ref: 'Prodigy Smart Arm', category: 'arms', model: 'smartarm',
    L: 1.3, W: 1.2, H: 2.1, dimsSource: 'estimation', weightKg: 120, weightSource: 'estimation',
    price: 5200, priceStatus: 'estimé', status: 'optionnelle', optional: true, url: 'https://www.primefitnessusa.com',
    clearance: c(0.9, 0.2, 0.5, 0.5), stations: 1, mobile: false, wallMounted: false,
    contents: [
      { label: 'Accessoire curl biceps', qty: 1, unitPrice: 900 },
      { label: 'Accessoire extension triceps', qty: 1, unitPrice: 900 },
    ],
    notes: 'À l’étude. Nécessite un rack compatible.',
  },
  {
    id: 'panatta-dual', short: 'Panatta Curl/Tri', name: 'Dual Curling / Triceps', brand: 'Panatta', ref: 'Dual Curling / Triceps', category: 'arms', model: 'armcurl',
    L: 1.55, W: 1.25, H: 1.7, dimsSource: 'estimation', weightKg: 280, weightSource: 'estimation',
    price: 6500, priceStatus: 'estimé', status: 'optionnelle', optional: true, url: 'https://www.panattasport.com',
    clearance: c(0.8, 0.3, 0.45, 0.45), stations: 1, mobile: false, wallMounted: false,
  },
  {
    id: 'shogun-nordexmax', short: 'NORD-EX MAX', name: 'NORD-EX MAX', brand: 'Shogun', ref: 'NORD-EX MAX', category: 'lower', model: 'nordicmax',
    L: 1.55, W: 0.8, H: 0.9, dimsSource: 'estimation', weightKg: 90, weightSource: 'estimation',
    price: 2400, priceStatus: 'estimé', status: 'optionnelle', optional: true,
    clearance: c(1.3, 0.3, 0.45, 0.45), stations: 1, mobile: true, wallMounted: false,
  },
]

/** Petit matériel sans implantation propre, rattaché au budget. */
export const LOOSE_EQUIPMENT: (SubItem & { category: Category; note?: string })[] = [
  { label: 'Barre olympique 20 kg', qty: 4, unitPrice: 380, category: 'free' },
  { label: 'Barre EZ', qty: 1, unitPrice: 160, category: 'free' },
  { label: 'Barre cambrée (rowing planche)', qty: 1, unitPrice: 320, category: 'back' },
  { label: 'Haltères 2 → 50 kg (22 paires ≈ 1 100 kg)', qty: 1, unitPrice: 5600, category: 'free', note: '≈ 5 €/kg' },
  { label: 'Disques bumper / fonte (≈ 550 kg)', qty: 1, unitPrice: 2000, category: 'free', note: '≈ 3,6 €/kg' },
  { label: 'Kettlebells 4 → 32 kg (9 pièces)', qty: 1, unitPrice: 850, category: 'prep' },
  { label: 'Wall balls 3 → 12 kg (6 pièces)', qty: 1, unitPrice: 420, category: 'prep' },
  { label: 'Élastiques, mobilité, tapis', qty: 1, unitPrice: 600, category: 'prep' },
]

export const CATALOG_BY_ID: Record<string, EquipDef> = Object.fromEntries(CATALOG.map((d) => [d.id, d]))
