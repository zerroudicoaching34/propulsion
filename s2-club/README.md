# S² Smart & Strong — Private Members Club · maquette 3D interactive

Application web de visualisation, de visite et d’étude d’implantation du futur club **Smart & Strong — S² Private Members Club** (« La force a son élégance »).

> **Maquette d’étude, pas un plan réglementaire.** Les dimensions du bâtiment viennent du cahier des charges client. Tout le reste (épaisseurs, escalier, dégagements, dimensions non fournies, prix) est une **hypothèse identifiée et modifiable**. Rien ici ne vaut conformité ERP, PMR ou structure.

## Lancer le projet

```bash
cd s2-club
npm install
npm run dev          # http://localhost:5173 (accessible sur le réseau local pour tablette / smartphone)
npm run build        # version statique dans dist/ (hébergeable telle quelle, chemins relatifs)
npm run preview      # sert dist/ sur http://localhost:4173
npm test             # tests du moteur géométrique (15 tests)
npm run analyse      # synthèse en ligne de commande des 3 configurations
npm run analyse -- --map A   # carte ASCII de la configuration A
npm run standalone   # un seul fichier HTML autonome (JS, CSS et polices intégrés) : dist/s2-club-standalone.html
```

La version autonome s'ouvre par simple double-clic, sans serveur, et peut être envoyée telle quelle (≈ 2,7 Mo).

Node 20+ requis. Navigateur avec WebGL 2 (Chrome, Edge, Safari, Firefox récents).

## Fonctionnalités

| Onglet | Contenu |
|---|---|
| **Vue 3D** | Vue isométrique en rotation libre et zoom, avec 5 vues prédéfinies (dessus, entrée, locaux…). On peut masquer le plafond, la toiture et les cloisons, et afficher une vue éclatée par zones. Sélection d’une machine avec sa fiche, silhouettes d’occupation et capture PNG haute définition. |
| **Plan 2D** | Vue orthographique de dessus en SVG : quadrillage métrique, cotes en mètres et centimètres, surfaces utiles des locaux, débattements de portes, escalier coté, dégagements et zone centrale libre. Export **SVG** et **PDF** (impression A3). |
| **Visite** | Déplacement à la première personne : ZQSD / WASD et souris sur ordinateur, joystick et glisser sur mobile. Collisions avec les murs, la trémie et les machines. Hauteur des yeux réglable (gabarits 1,50 → 2,10 m). Vestiaires, bureau, salle de formation et sanitaires sont visitables. |
| **Implantation** | Éditeur : glisser-déposer sur le plan (pas de 5 cm), coordonnées et rotation au clavier ou à la saisie. États « en service », « rangé » et « en réserve ». Ajout d’équipements et activation des options. Cloisons déplaçables, fusion de locaux, variante « formation 15 places ». Paramètres modifiables : hauteur sous plafond, épaisseurs, largeur de circulation. **Alertes rouges et orange en temps réel.** |
| **Inventaire** | Toutes les machines par lab, quantités, statut (validée / optionnelle / à confirmer), source des dimensions, fiche détaillée. |
| **Budget** | Budget calculé selon les équipements activés. Les prix estimés sont distingués des devis confirmés (saisie du devis par ligne). Export CSV. |
| **Surfaces** | Surfaces du bâtiment, des locaux (cloisons déduites) et du plateau : occupée, opérationnelle, circulation, libre, zone centrale continue. Postes simultanés, capacité de la salle de formation, diagnostic de capacité, hypothèses, points réglementaires à vérifier. |
| **Configurations** | A, B, C et les variantes sauvegardées, avec tableau comparatif. Sauvegarde automatique (navigateur), « sauvegarder sous », réinitialisation, **export et import JSON**. |
| **Animation** | Visite cinématique de 120 s en 9 séquences : lecture, pause, reprise, vitesse, saut de séquence, frise. Enregistrement WebM en temps réel dans le navigateur, ou rendu MP4 image par image (voir plus bas). |

Le bouton ⤢ de la barre supérieure passe en plein écran pour les présentations. L’interface s’adapte aux ordinateurs, tablettes et smartphones : sur mobile, le panneau devient un tiroir en bas d’écran.

## Organisation du code

```
src/
  data/building.ts     ← SOURCE UNIQUE des dimensions du bâtiment, découpage des locaux, hypothèses H1–H11
  data/catalog.ts      ← SOURCE UNIQUE des équipements : L × l × h, dégagements, poids, prix, statut, liens
  data/layouts.ts      ← configurations A, B, C (positions)
  data/place.ts        ← aide au placement par coin de zone opérationnelle
  engine/geometry.ts   ← rectangles orientés, SAT, grille de surfaces, plus grand rectangle libre
  engine/building.ts   ← bâtiment dérivé : murs avec épaisseur, ouvertures, portes, escalier, surfaces
  engine/analysis.ts   ← collisions (murs, machines, dégagements, circulations), surfaces, postes
  engine/budget.ts     ← budget (estimé / devis)
  engine/rooms.ts      ← capacité de la salle de formation
  three/               ← scène React Three Fiber : bâtiment, escalier, locaux, 31 modèles procéduraux,
                         silhouettes, visite immersive, caméra cinématique, extérieur
  ui/                  ← panneaux, plan SVG coté, contrôles tactiles, titres de la cinématique
  state/               ← Zustand (sauvegarde locale) + cache d’analyse partagé
scripts/analyse.ts     ← analyse en ligne de commande
scripts/render-video.cjs ← rendu MP4 image par image
tests/engine.test.ts   ← tests du moteur
```

**Repère** : 1 unité = 1 m. Origine à l’angle intérieur nord-ouest (en haut à gauche du plan), x vers la droite (16 m), z vers le bas du plan (17,28 m), y vers le haut. Les locaux occupent z 0 → 4, le plateau z 4 → 17,28, et l’escalier l’angle inférieur droit. La direction du nord n’étant pas connue, le plan indique « N ? ».

### Modifier une dimension

- **Bâtiment** : `src/data/building.ts` (ou l’onglet Implantation pour la hauteur sous plafond, les épaisseurs, la circulation et les cloisons). La largeur de 16 m et la longueur de 17,28 m ne sont volontairement pas modifiables dans l’interface.
- **Machine** : `src/data/catalog.ts` → `L` (longueur, axe avant-arrière), `W` (largeur), `H`, `clearance` (dégagements avant / arrière / gauche / droite). Le modèle 3D, l’empreinte, les collisions et les surfaces suivent automatiquement.
- **Ajouter un équipement** : ajouter une entrée au catalogue (choisir un `model` existant ou en écrire un dans `src/three/models.tsx`). Il apparaît ensuite dans l’éditeur et l’inventaire.

## Résultats de l’étude (paramètres par défaut)

**Bâtiment**

| Élément | Valeur |
|---|---|
| Surface géométrique totale | 276,48 m² |
| Plateau sportif brut | 212,48 m² |
| Plateau sportif net (escalier déduit) | 203,48 m² |
| Locaux : 60,45 m² utiles | 3,55 m² perdus en cloisons de 10 cm |
| Escalier (hypothèse) | 2 volées de 11 marches de 17,3 cm, giron de 27 cm, 2h + g = 61,5 cm, dans l’enveloppe 5 × 1,80 m |

**Plateau par configuration**

| Configuration | Occupée | Opérationnelle | Circulation | Libre | Centrale continue | Postes | Alertes |
|---|---|---|---|---|---|---|---|
| A — Coaching privé | 45,9 m² | 153,5 m² | 33,1 m² | 16,6 m² | 3,5 m² | 23 | 1 rouge (réserve), 6 orange |
| B — Private Members Club | 47,3 m² | 155,1 m² | 33,1 m² | 15,1 m² | 1,9 m² | 24 | 1 rouge (réserve), 14 orange |
| C — Performance & formation | 43,3 m² | 137,3 m² | 33,1 m² | 32,9 m² | 14,3 m² (22,6 m² machines à l’arrêt) | 21 | 1 rouge (réserve), 6 orange |

### Conclusion principale : le programme dépasse la capacité du plateau

- Le programme validé, avec les dégagements retenus et sans superposition, demande **≈ 185 m²** de surfaces opérationnelles.
- Il reste **≈ 170 m²** sur le plateau net une fois déduites les circulations principales (1,20 m devant les locaux et 1,20 m de l’entrée vers les vestiaires).
- Conséquences :
  - **la deuxième H-115 ne trouve pas de place** : elle reste « en réserve », signalée en rouge ;
  - plusieurs dégagements se superposent de quelques centimètres (signalés en orange) ;
  - **une zone centrale continue de 40 à 55 m² n’est pas atteignable** avec l’inventaire complet. La configuration C libère 14,3 m² continus (22,6 m² machines à l’arrêt).

**Pistes d’arbitrage**, à tester dans l’éditeur :
1. Une seule H-115 : elle est déjà hybride extension / curl.
2. Rack mural rabattable sur un seul poste, ou un seul rack.
3. Tapis incurvés : 1 au lieu de 2 (chacun exige 2 m de zone de sécurité arrière).
4. Rangements d’haltères verticaux (moins profonds).
5. Faire valider des dégagements plus serrés par les fournisseurs : ce sont les hypothèses H8.
6. Revoir la circulation entrée → vestiaires, par exemple en déplaçant l’accès.

**Salle de formation**
- 12 m² (11,31 m² utiles) → environ **8 places** en chaises à tablette : 15 élèves n’y tiennent pas.
- La « variante formation 15 places » donne 5,20 m de large : bureau 2,20, vestiaires 2,60, sanitaires PMR 1,70. Elle offre 19,9 m² utiles, soit ≈ 17 places en chaises à tablette.
- Les vestiaires et sanitaires réduits de cette variante restent à valider.

## Modèles 3D et droits

- Aucun modèle constructeur libre de droits n’était disponible dans cet environnement, et Blender n’y est pas installé. **Tous les équipements sont des modèles procéduraux** à l’échelle exacte du catalogue : châssis, selleries, leviers, poignées, piles de charges, tenons et disques.
- Ce sont des **approximations géométriques identifiées comme telles**, pas des reproductions constructeur.
- Les textures (caoutchouc, béton, bois, carrelage, bardage) sont générées par programme.
- La police Montserrat est sous licence OFL. Le monogramme S² est un logo provisoire, remplaçable : fonction `logoTexture` dans `src/three/Building.tsx` et composant `Monogram` dans `src/App.tsx`.

## Vidéo de la visite

- **Dans l’application** : onglet Animation → « Enregistrer la visite (WebM) ». La capture se fait en temps réel ; l’onglet doit rester visible.
- **MP4 image par image** (reproductible) :

```bash
npm run build && npx vite preview --port 4173 &
npm run render:video     # ou : node scripts/render-video.cjs --fps 30 --width 1920 --height 1080 --quality high
```

Le script pilote la cinématique image par image (`window.__s2.frameImage`) : il lit directement le canvas WebGL et compose les bandes et les titres. Le résultat est identique quelle que soit la puissance de la machine. Il nécessite Playwright (Chromium) et FFmpeg.

## Points à faire vérifier par des professionnels (1er étage)

Capacité portante du plancher et charges ponctuelles (racks, plate-loaded, disques), vibrations, accessibilité PMR (dont l’accès au 1er étage), évacuation et dégagements, classement ERP (type X), ventilation, acoustique, conditions d’exploitation autonome (badge, vidéo, alarme, procédure d’urgence).

La liste complète des hypothèses (H1 à H11) est affichée dans l’onglet Surfaces et figure dans `src/data/building.ts`.
