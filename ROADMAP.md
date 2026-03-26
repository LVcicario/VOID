# VOID — Implementation Roadmap

Chaque phase produit un artefact fonctionnel et démontrable. Les phases sont
séquentielles mais un chevauchement est possible entre workstreams non-dépendants.

---

## Phase 0 : Project Scaffolding

**Durée** : 2-3 jours
**Dépendances** : Aucune

### Livrables
- Next.js 16 initialisé avec App Router, TypeScript strict, Turbopack
- Tailwind CSS v4 configuré dark-first avec design tokens custom
- Three.js WebGPU renderer smoke test (cube rotatif sur fond noir)
- GSAP + Lenis intégrés avec sync ScrollTrigger
- Zustand stores scaffoldés (shells vides)
- ESLint + Prettier configurés
- Git repo initialisé avec conventional commits
- CLAUDE.md et ROADMAP.md committés
- CI pipeline (lint + type-check)

### Fichiers
```
next.config.ts
tsconfig.json
package.json
.gitignore
.eslintrc.json
.prettierrc
.env.example
src/app/layout.tsx
src/app/page.tsx (placeholder)
src/app/globals.css
src/engine/core/Engine.ts (init minimal)
src/engine/core/Renderer.ts (init WebGPU)
src/stores/useEngineStore.ts
src/stores/useAccessibilityStore.ts
src/components/providers/LenisProvider.tsx
src/components/providers/AccessibilityProvider.tsx
src/hooks/useGPUCapabilities.ts
src/lib/constants.ts
src/types/global.d.ts (types ambiants WebGPU)
```

### Challenges Techniques
- Init async WebGPU : await obligatoire avant premier render
- Tailwind v4 : config CSS-native, plus de `tailwind.config.js` avec content arrays
- Sync Lenis + ScrollTrigger : doit etre etabli correctement des le depart
- Turbopack : tester import fichiers `.wgsl` tot

### Definition of Done
- `npm run dev` affiche une page noire avec un cube Three.js rotatif (WebGPU)
- Smooth scrolling fonctionne via Lenis
- TypeScript compile avec zero erreurs en strict
- ESLint passe avec zero warnings

---

## Phase 1 : Le Portail (ENTREE)

**Durée** : 1-2 semaines
**Dépendances** : Phase 0

### Livrables
- Experience de chargement : texte manifeste lettre par lettre pendant le chargement des assets
- Environnement 3D ambiant sur la page portail (champ de particules ou surface procedurale)
- Curseur custom (orbe lumineux avec rayon context-sensitive et trainee lumiere 200ms)
- Systeme typographique de base (serif display + monospace fonctionnel)
- Bibliotheque d'easings cubic-bezier custom
- Base responsive (detection viewport, flag mobile vs desktop)
- Support `prefers-reduced-motion` des le jour 1

### Fichiers
```
src/app/loading.tsx
src/components/ui/Cursor.tsx
src/components/ui/LoadingManifesto.tsx
src/components/canvas/PortalCanvas.tsx
src/engine/core/Scene.ts
src/engine/core/Camera.ts
src/engine/core/Clock.ts
src/engine/core/InputManager.ts
src/engine/core/ResourceLoader.ts
src/engine/core/Disposer.ts
src/engine/objects/ParticleField.ts
src/engine/shaders/tsl/particle.tsl.ts
src/engine/shaders/tsl/portal.tsl.ts
src/engine/postprocessing/PostProcessingPipeline.ts
src/engine/postprocessing/BloomPass.ts
src/lib/cubicBezier.ts
src/lib/math.ts
src/hooks/useMediaQuery.ts
src/hooks/useEngine.ts
src/components/providers/EngineProvider.tsx
public/fonts/display/[fichiers font]
public/fonts/mono/[fichiers font]
```

### Challenges Techniques
- Canvas overlay pour trainee curseur : `pointer-events: none`, ne doit pas interferer avec les events 3D
- Loading state doit paraitre intentionnel, pas casse — timing du texte manifeste doit matcher le chargement reel
- Performance du champ de particules : compute shaders des le depart, pas d'updates CPU-side
- Bloom post-processing sur WebGPU necessite le nouveau pipeline TSL

### Definition of Done
- Ouvrir le site montre le texte manifeste pendant le chargement, puis revele le portail 3D ambiant
- Curseur custom suit la souris avec taille adaptee au contexte
- Trainee du curseur persiste 200ms
- 60fps sur GPU mid-range (ex: GTX 1060 / M1 Mac)
- `prefers-reduced-motion` montre un portail statique sans animation
- Lighthouse performance score > 80

---

## Phase 2 : Systeme de Mondes (MONDE)

**Durée** : 3-4 semaines
**Dépendances** : Phase 1

### Livrables
- Classe abstraite `World` et systeme lifecycle `WorldManager`
- Un monde de collection entierement implemente (ARCANE comme reference)
- Navigation spatiale premiere personne (mouse-look + WASD sur desktop)
- Systeme de zones : sous-univers dans un monde avec traitement visuel distinct
- Decouverte produit : s'approcher d'un objet 3D le revele comme produit
- Interaction hover : le monde se reorganise autour du produit selectionne
- Transitions camera fluides entre zones
- Navigation store track la position spatiale pour le routing

### Fichiers
```
src/engine/world/World.ts
src/engine/world/WorldManager.ts
src/engine/world/Zone.ts
src/engine/world/collections/ArcaneWorld.ts
src/engine/camera/CinematicController.ts
src/engine/camera/FirstPersonController.ts
src/engine/camera/OrbitController.ts
src/engine/objects/LiquidSurface.ts
src/engine/objects/EnvironmentProbe.ts
src/engine/shaders/tsl/glass.tsl.ts
src/engine/shaders/compute/particles.wgsl
src/app/monde/layout.tsx
src/app/monde/page.tsx
src/app/monde/[zoneSlug]/page.tsx
src/stores/useWorldStore.ts
src/stores/useNavigationStore.ts
src/components/canvas/WorldCanvas.tsx
src/components/transitions/WorldTransition.tsx
src/components/transitions/ZoneTransition.tsx
src/components/ui/NavigationOrb.tsx
src/collections/types.ts
src/collections/registry.ts
src/collections/arcane/index.ts
src/collections/arcane/zones.ts
src/collections/arcane/pieces.ts
src/collections/arcane/theme.ts
src/types/engine.d.ts
src/types/collection.d.ts
src/types/navigation.d.ts
```

### Challenges Techniques
- Navigation spatiale sans router traditionnel : l'URL doit refleter la position 3D sans rechargement DOM. Utiliser shallow routing Next.js + `window.history.replaceState`
- Reorganisation du monde au hover : couteux en calcul, throttle le raycasting, utiliser GSAP timeline avec `will-change`
- Transitions de zone : maintenir 60fps, precharger les assets des zones adjacentes
- Gestion memoire : decharger les zones non visibles pour rester dans le budget GPU

### Definition of Done
- L'utilisateur peut entrer dans le monde ARCANE et naviguer librement en 3D
- Au moins 3 zones explorables avec traitements visuels distincts
- Hoverer un objet produit cause la reorganisation du monde autour de lui
- L'URL se met a jour pour refleter la position dans la zone
- Le bouton retour fonctionne (historique spatial)
- 60fps maintenu pendant la navigation
- Le monde se decharge proprement en quittant (zero fuite memoire GPU)

---

## Phase 3 : Pages Produit (PIECE)

**Durée** : 3-4 semaines
**Dépendances** : Phase 2

### Livrables
- Viewer 3D produit : rotation drag, zoom scroll (isole du scroll page), inspection matiere
- Simulation de tissu sur modele vetement (physique temps reel)
- Swap de coloris via changement parametres shader (sans rechargement)
- Scrollytelling narratif produit (fibre → tissage → coupe → porte)
- GSAP ScrollTrigger sections pinees avec Lenis
- Interface d'intention "Acquerir" avec selection taille via avatar
- Overlay paiement avec fond monde 3D floute
- Transition du monde vers page produit (le produit "s'etend" depuis le monde)

### Fichiers
```
src/app/monde/[zoneSlug]/[pieceSlug]/page.tsx
src/components/canvas/ProductCanvas.tsx
src/components/scrollytelling/MaterialStory.tsx
src/components/scrollytelling/ScrollSection.tsx
src/components/scrollytelling/ProgressIndicator.tsx
src/components/ui/SizeSelector.tsx
src/components/ui/PaymentOverlay.tsx
src/components/transitions/ProductReveal.tsx
src/engine/objects/GarmentViewer.ts
src/engine/objects/ClothSimulator.ts
src/engine/shaders/tsl/cloth.tsl.ts
src/engine/shaders/compute/cloth.wgsl
src/stores/useCartStore.ts
src/hooks/useScrollTrigger.ts
src/hooks/useLenis.ts
src/collections/arcane/pieces.ts (donnees reelles)
src/collections/arcane/soundscape.ts
```

### Challenges Techniques
- Isolation du scroll : le viewer 3D doit capturer le scroll pour le zoom pendant que le scroll page continue pour la narration. Lenis necessite config custom `wrapper`/`content` ou toggle base sur intersection
- Cloth simulation compute shader + rendering dans la meme frame : budgeter le temps GPU. Envisager cloth sim a 30fps avec interpolation pour le visuel a 60fps
- Scrollytelling pinning avec GSAP dans Next.js App Router : gestion des refs avec `useGSAP` hook et scope
- Swap de coloris instantane : pre-compiler toutes les variantes materiaux

### Definition of Done
- Cliquer un produit dans le monde transitionne fluidement vers la page produit
- Viewer 3D supporte rotation et zoom avec simulation de tissu
- Au moins 2 coloris swappent instantanement
- Sequence scrollytelling complete : fibre → tissage → coupe → porte
- Selection taille via avatar UI fonctionne
- Overlay paiement apparait avec fond floute
- Navigation retour revient au monde a la meme position
- 60fps maintenu (cloth sim peut tourner a 30fps en interne)

---

## Phase 4 : Moteur Audio

**Durée** : 2-3 semaines
**Dépendances** : Phase 2 (necessite le systeme de mondes pour le positionnement spatial)

### Livrables
- Moteur audio ambiant generatif (pas des playlists)
- Audio spatial 3D avec panning HRTF base sur la position camera dans le monde
- Profils sonores par zone (outdoor = vent, evening = piano, etc.)
- Modulation heure locale (atmosphere diurne vs nocturne)
- UX consentement son : activation "Entrer dans la frequence" au hover
- Audio reagit a la position de la souris dans l'espace 3D
- Crossfades audio fluides entre zones

### Fichiers
```
src/audio/AudioEngine.ts
src/audio/SoundscapeGenerator.ts
src/audio/SpatialAudioManager.ts
src/audio/ZoneSoundProfile.ts
src/audio/TimeOfDayModulator.ts
src/components/ui/SoundToggle.tsx
src/stores/useAudioStore.ts
src/hooks/useAudio.ts
src/hooks/useSpatialAudio.ts
src/lib/time.ts
src/types/audio.d.ts
src/components/providers/AudioProvider.tsx
src/collections/arcane/soundscape.ts (finaliser)
public/audio/ir/hrtf-*.wav (reponses impulsionnelles HRTF)
```

### Challenges Techniques
- Politique autoplay Web Audio API : le contexte audio doit etre cree/resume depuis un geste utilisateur. L'interaction "Entrer dans la frequence" doit trigger `audioContext.resume()`
- Latence Web Audio Safari iOS : utiliser buffers plus petits et AudioWorklet ou possible
- Transport Tone.js doit se synchroniser avec la render loop de l'engine
- HRTF : le chargement des fichiers impulse response via ConvolverNode ajoute de la latence. Precharger pendant la phase manifeste
- Crossfading entre soundscapes de zone sans glitchs audio : gestion soignee des gain nodes

### Definition of Done
- Consentement son fonctionne (hover pour activer)
- Audio ambiant generatif joue, variant selon l'heure locale
- Se deplacer entre les zones change le soundscape fluidement
- L'audio est spatial : les sons ont une position 3D relative a la camera
- La position de la souris influence les parametres audio
- Mute/unmute fonctionne sans glitchs
- Aucun son ne joue sans consentement explicite
- Le moteur audio se dispose proprement en quittant la page

---

## Phase 5 : AR Try-On

**Durée** : 3-4 semaines
**Dépendances** : Phase 3 (necessite le viewer produit et les modeles vetements)

### Livrables
- Demande permission camera avec UX respectueuse
- Detection de pose MediaPipe depuis le flux webcam
- Overlay vetement projete sur les landmarks du corps detectes
- Simulation tissu s'ajuste aux proportions detectees
- Estimation lumiere ambiante depuis le flux camera pour rendu realiste
- Fallback desktop : avatar morphable depuis poids/taille saisis
- Mobile : camera frontale pour body tracking, camera arriere pour placement AR

### Fichiers
```
src/engine/ar/PoseTracker.ts
src/engine/ar/GarmentOverlay.ts
src/engine/ar/AvatarGenerator.ts
src/engine/ar/CameraEstimator.ts
src/components/canvas/ARCanvas.tsx
src/hooks/useCamera.ts
```

### Challenges Techniques
- Detection de pose MediaPipe + rendu Three.js + cloth simulation simultanement : workload GPU le plus lourd du projet. MediaPipe doit tourner dans un Web Worker
- Projection landmarks vers 3D : MediaPipe donne 2D + profondeur relative. Mapping vers les coordonnees Three.js necessite calibration
- Estimation lumiere : analyser la temperature couleur et luminosite du flux camera. Approximatif mais ajoute du realisme
- Throttling thermique mobile : AR + cloth sim va atteindre les limites thermiques. Prevoir un "lite mode" qui reduit la fidelite cloth sim

### Definition of Done
- Le flow de permission camera fonctionne avec un messaging de consentement clair
- Le vetement apparait sur le corps de l'utilisateur via webcam avec alignement raisonnable
- La simulation tissu s'adapte aux proportions du corps
- Le fallback avatar desktop fonctionne avec saisie poids/taille
- La performance reste au-dessus de 30fps pendant l'AR (60fps ideal, 30 acceptable)
- Message fallback affiche si le device n'a pas de camera ou pas de WebGPU

---

## Phase 6 : SIGNAL (Profil Utilisateur)

**Durée** : 2-3 semaines
**Dépendances** : Phase 2, Phase 4 (necessite navigation monde + donnees audio)

### Livrables
- Systeme d'empreinte comportementale anonyme (pas de compte requis)
- Tracking : vitesse de navigation, temps de presence par zone, attention aux textures, preferences sonores
- Algorithme de calcul du profil sensoriel
- Stockage local-first (IndexedDB), sync cloud optionnelle
- Page SIGNAL : carte temporelle visuelle des mondes visites et pieces explorees
- Biographie navigable du rapport a la marque (rendu WebGL)
- Opt-in "Reveler votre signal" pour persistence cloud
- Stub moteur de recommandation (base sensorielle, pas achats)

### Fichiers
```
src/app/signal/page.tsx
src/stores/useSignalStore.ts
src/lib/analytics.ts
src/types/signal.d.ts
src/app/api/signal/route.ts
```

### Challenges Techniques
- Vie privee : tout le tracking doit etre transparent, local-first, opt-in pour le cloud. Conformite RGPD obligatoire. Pas de cookies pour le tracking — utiliser IndexedDB
- Calcul du profil comportemental : definir des "dimensions sensorielles" significatives a partir des donnees brutes de navigation. Commencer simple (vitesse, temps, type de texture)
- La visualisation page SIGNAL ne doit pas concurrencer le renderer monde pour les ressources GPU

### Definition of Done
- Le comportement de navigation est capture silencieusement dans IndexedDB local
- La page SIGNAL montre une carte visuelle des mondes visites et pieces explorees
- Le profil sensoriel affiche les tendances utilisateur (ex: "attire par les textures", "explorateur lent")
- L'opt-in "Reveler votre signal" persiste les donnees sur le serveur
- Les donnees du profil peuvent etre effacees par l'utilisateur
- Aucune donnee personnelle n'est collectee sans consentement

---

## Phase 7 : Experience Mobile

**Durée** : 2-3 semaines
**Dépendances** : Phase 2, Phase 5 (necessite systeme monde + AR)

### Livrables
- Navigation monde pilotee par gyroscope (incliner pour se deplacer)
- Double-tap pour s'approcher d'un produit
- Patterns de retour haptique par type de tissu (Taptic Engine / Vibration API)
- UI optimisee touch (cibles 44px minimum)
- Controles camera specifiques mobile pour l'AR
- Complexite 3D reduite pour les budgets GPU mobile
- Mode portrait comme experience "rituel" distincte

### Fichiers
```
src/engine/camera/GyroscopeController.ts
src/audio/HapticsManager.ts
src/hooks/useGyroscope.ts
src/hooks/useHaptics.ts
src/lib/haptics.ts
```

### Challenges Techniques
- L'API Gyroscope necessite HTTPS et permission utilisateur sur iOS 13+
- Patterns haptiques : l'API Vibration sur Android est basique (on/off/duree) ; le Taptic Engine iOS est plus riche mais pas directement accessible depuis le web. Utiliser des sequences de patterns pour simuler les differences de texture
- Les budgets GPU mobile sont 5-10x plus petits que desktop. Implementer du LOD (level of detail) agressif, reduire le nombre de particules, simplifier les shaders
- Throttling thermique : le rendu 3D soutenu sur mobile cause du throttling. Monitorer et adapter la qualite

### Definition of Done
- La navigation gyroscope fonctionne sur iOS et Android
- Le retour haptique se declenche en touchant differents types de tissu
- Toutes les cibles touch respectent le minimum 44px
- Les reglages qualite specifiques mobile maintiennent le framerate au-dessus de 30fps
- L'interaction double-tap fonctionne pour s'approcher d'un produit
- L'AR try-on fonctionne avec cameras frontale et arriere sur mobile

---

## Phase 8 : Easter Eggs, 404, Micro-Interactions

**Durée** : 1-2 semaines
**Dépendances** : Phase 1, Phase 2, Phase 3 (necessite toute l'UI core)

### Livrables
- Page 404 : vetement solitaire se decomposant en particules dans le vide
- Produit cache par monde (apparait apres 7+ minutes + comportement specifique)
- Animations typographiques des boutons (swap texte lettre par lettre avec son clavier)
- Transitions morph de page (pas de rechargement DOM, GSAP morph entre etats)
- Effets hover : reorganisation monde, focus lumiere, mono-isation son
- Etats de chargement intentionnels partout dans l'app

### Fichiers
```
src/app/not-found.tsx
src/components/ui/TypewriterText.tsx
src/engine/objects/EasterEggManager.ts
```

### Challenges Techniques
- Tracking easter egg : detecter "7 minutes + ecoute du son + zoom sur un detail" sans que ca semble de la surveillance. Utiliser les donnees du store SIGNAL
- Swap texte lettre par lettre avec son : timing precis. Utiliser GSAP SplitText + one-shot samples Tone.js synces a chaque lettre
- Transitions morph : GSAP Flip plugin pour le morphing d'elements DOM entre etats. Complexe quand des canvas 3D sont impliques — le canvas doit persister a travers les transitions

### Definition of Done
- Le 404 montre un vetement qui se decompose avec la legende
- Au moins un produit cache est decouvrable dans le monde ARCANE
- Les animations texte de boutons fonctionnent avec l'effet son clavier
- Les transitions d'etat morphent fluidement (aucun rechargement de page visible)
- Tous les etats de chargement montrent du contenu contextuel, jamais de spinners

---

## Phase 9 : Performance, Accessibilite, Polish

**Durée** : 2-3 semaines
**Dépendances** : Toutes les phases precedentes

### Livrables
- Audit et passe d'optimisation performance
- Pipeline d'optimisation assets (modeles Draco, textures KTX2, images AVIF)
- Code splitting : chunks par route, mondes 3D lazy-loaded
- Streaming SSR pour le chargement initial
- Audit accessibilite complet
- `prefers-reduced-motion` pleinement implemente sur toutes les pages
- Mode haut contraste
- Navigation clavier a travers les mondes 3D
- Support lecteur d'ecran (regions aria-live pour contenu 3D)
- Scores Lighthouse : Performance > 90, Accessibilite > 90
- Error boundaries a chaque niveau
- Integration analytics
- SEO : meta tags, OpenGraph, donnees structurees

### Fichiers
```
scripts/optimize-models.ts
scripts/generate-textures.ts
scripts/validate-collections.ts
src/components/ui/AccessibilityPanel.tsx
src/app/error.tsx
src/app/monde/error.tsx
+ Modifications extensives aux fichiers existants
```

### Challenges Techniques
- Code splitting un moteur 3D est non-trivial. Le core engine doit charger upfront, mais le code et les assets specifiques aux mondes doivent etre lazy-loaded par route
- Chargement textures KTX2 necessite KTX2Loader et un module WASM basis_transcoder. Doit etre configure pour le handling WASM de Turbopack
- Navigation clavier en 3D : implementer un systeme de focus qui mappe les fleches au mouvement et Tab pour cycler les objets interactifs
- Lecteur d'ecran : le contenu 3D est inheremment visuel. Fournir des descriptions aria-live riches

### Definition of Done
- Lighthouse Performance > 90 desktop, > 70 mobile
- Lighthouse Accessibilite > 90
- Tous les assets 3D compresses (Draco + KTX2)
- Code splitting verifie : bundle initial < 200KB gzipped
- Navigation clavier complete fonctionne a travers mondes et produits
- Lecteur d'ecran fournit une narration significative du contenu 3D
- `prefers-reduced-motion` desactive toute animation, montre des equivalents statiques
- Zero erreurs console en build production

---

## Phase 10 : Deploiement Production

**Durée** : 1-2 semaines
**Dépendances** : Phase 9

### Livrables
- Configuration build production (Vercel ou Cloudflare Pages)
- Configuration CDN pour assets 3D (edge caching, streaming)
- Gestion variables d'environnement
- Monitoring erreurs (Sentry ou similaire)
- Monitoring performance (Web Vitals, metriques GPU custom)
- Environnement staging
- Deploiement production avec capacite rollback
- Configuration DNS et SSL
- Strategie d'invalidation cache pour assets 3D
- Tests de charge pour sessions 3D concurrentes

### Fichiers
```
vercel.json (ou equivalent)
.env.production
scripts/deploy.ts
Fichiers de configuration monitoring
```

### Challenges Techniques
- CDN assets 3D : modeles et textures doivent etre servis depuis l'edge avec caching agressif mais aussi supporter l'invalidation quand les assets sont mis a jour. Utiliser des noms de fichiers content-hash
- Fallback WebGPU : la production doit degrader gracieusement vers WebGL2 sur les browsers qui revoquent WebGPU. Tester les chemins de fallback
- Fuites memoire en production : les sessions prolongees (30+ minutes d'exploration) ne doivent pas accumuler de memoire GPU. Stress tester avec des sessions longues
- CORS pour assets 3D si servis depuis un domaine CDN separe

### Definition of Done
- Le site production est live et accessible
- Toutes les routes chargent correctement
- Les assets 3D streament depuis le CDN en < 2s
- Le monitoring d'erreurs capture et remonte les problemes
- Le monitoring performance track les Web Vitals et metriques GPU
- L'environnement staging miroire la production
- La procedure de rollback est documentee et testee
- SSL/TLS configure avec notation A+

---

## Resume Timeline

| Phase | Nom | Durée | Cumul |
|-------|-----|-------|-------|
| 0 | Scaffolding | 2-3 jours | 0.5 sem |
| 1 | Portail (ENTREE) | 1-2 sem | 2.5 sem |
| 2 | Systeme de Mondes | 3-4 sem | 6.5 sem |
| 3 | Pages Produit | 3-4 sem | 10.5 sem |
| 4 | Moteur Audio | 2-3 sem | 13 sem |
| 5 | AR Try-On | 3-4 sem | 17 sem |
| 6 | SIGNAL | 2-3 sem | 20 sem |
| 7 | Mobile | 2-3 sem | 23 sem |
| 8 | Easter Eggs / Polish | 1-2 sem | 25 sem |
| 9 | Perf / Accessibilite | 2-3 sem | 28 sem |
| 10 | Deploiement | 1-2 sem | 30 sem |

**Durée totale estimée : 28-30 semaines (~7 mois) pour un dev solo / petite équipe en intensif.**

Les phases 4, 6 et 7 peuvent partiellement se chevaucher car elles ont des
dépendances non-concurrentes. Avec parallelisation, le chemin critique peut
etre reduit a environ 22-24 semaines.
