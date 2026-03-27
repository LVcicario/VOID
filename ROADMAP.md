# VOID — Roadmap to Ship

> Mise a jour : Mars 2026. Basee sur l'audit du projet apres Phases 0-2.

## Etat actuel

| Done | En cours | Pas commence |
|------|----------|--------------|
| Portail + manifeste | Page produit (partiel) | Audio |
| Monde ARCANE (35 AlienForms) | Checkout (simule) | 404 / Erreurs |
| Navigation spatiale (scroll + souris) | | Archives / Signal |
| Curseur custom + parallax | | Mobile |
| Systeme de collections data-driven | | SEO / Perf / A11y |
| 5 produits avec coloris/tailles/prix | | Deploiement |
| Transition dimensionnelle monde → produit | | |
| Photo produit avec levitation | | |
| Color sweep wave | | |

---

## Phase A : Finir les Pages Produit

> Priorite absolue. C'est la ou l'argent rentre.

### A1 — Scrollytelling immersif
- `MaterialStory.tsx` : sequence plein ecran fibre → tissage → coupe → porte
- Chaque etape du story[] declenche une section pinnee (GSAP ScrollTrigger)
- Le texte apparait en grande taille monospace, une phrase a la fois
- Entre les phrases : separateurs animes (ligne qui s'etend, point qui pulse)
- La forme 3D AlienForm reagit au scroll (rotation, scale shift par section)

### A2 — Transitions produit raffinées
- Quand on clique un produit dans le monde : la forme AlienForm du monde se transforme en la forme de la page produit (morph GSAP, pas un cut)
- Retour au monde : la forme shrink et revient a sa position d'origine
- Smooth, cinematique, zero coupure

### A3 — Multi-images produit
- Support de plusieurs photos par produit (carousel vertical au scroll ou swipe)
- Chaque photo a la levitation + parallax
- Transition douce entre les images (cross-fade avec GSAP)

### A4 — Checkout polish
- Animation de confirmation plus spectaculaire (la forme explose en particules)
- Email de confirmation simule (overlay lettre poetique)
- Transition retour au monde apres achat

**Fichiers** : `MaterialStory.tsx`, `ScrollSection.tsx`, `ProductReveal.tsx`, modifier `ProductUniverse.tsx`, `ProductScene.tsx`, `monde/page.tsx`

---

## Phase B : Le Son

> Un site immersif sans son est un film muet. Le son transforme tout.

### B1 — Moteur audio generatif
- `AudioEngine.ts` : init Tone.js, gestion du contexte audio, master volume
- Consentement : "Entrer dans la frequence" — hover pour activer, jamais d'autoplay
- `SoundToggle.tsx` : composant UI minimal pour activer/couper le son

### B2 — Soundscapes par zone
- `SoundscapeGenerator.ts` : composition procedurale en temps reel
- Chaque zone du monde a un profil sonore different :
  - Zone Nord → tintements cristallins, aigus, resonnance metallique
  - Zone Eclat → basses profondes, pulsations, craquements
  - Zone Abime → drone sub-bass, silence quasi-total, sons lointains
- Crossfade fluide quand on scroll entre les zones

### B3 — Son spatial 3D
- `SpatialAudioManager.ts` : Web Audio API PannerNode + HRTF
- Les sons ont une position dans l'espace 3D
- Se rapprocher d'un produit → son unique qui emerge
- S'eloigner → le son se dissout

### B4 — Son adaptatif
- `TimeOfDayModulator.ts` : l'ambiance change selon l'heure locale
  - Nuit (21h-6h) : plus sombre, basses plus profondes, tempo plus lent
  - Jour : plus lumineux, aigus plus presents
- Souris : la position du curseur influence subtilement le mix

### B5 — Sons UI
- Clic sur un coloris → note cristalline courte
- Selection taille → tick mecanique discret
- Hover produit → frequence qui monte
- "ACQUERIR" → accord resonnant
- Tous a 3dB max — subtils, jamais intrusifs

**Fichiers** : `src/audio/AudioEngine.ts`, `SoundscapeGenerator.ts`, `SpatialAudioManager.ts`, `ZoneSoundProfile.ts`, `TimeOfDayModulator.ts`, `SoundToggle.tsx`, `AudioProvider.tsx`, `useAudioStore.ts`

---

## Phase C : Les Pages Manquantes

### C1 — Page 404 (le moment wow)
- Un AlienForm solitaire flotte dans le vide complet
- La forme se decompose lentement en particules (vertex → points qui driftent)
- Aucune explication, juste l'objet qui meurt
- En bas, en micro-texte : *"Cette page n'existe pas. Cette piece, si."*
- Lien vers le Monde
- Le tout sur 5 secondes d'animation puis boucle

### C2 — Page Archives (musee interactif)
- Collection passees (quand il y en aura) presentees comme un couloir de musee
- Pour l'instant : une page sobre avec le manifeste ARCANE et un lien vers le monde
- Layout : texte centre, fond noir, typographie dramatique

### C3 — Page Signal (profil sensoriel)
- Tracking comportemental local (IndexedDB) :
  - Zones visitees, temps passe, produits hovers, coloris preferes
- Page SIGNAL : carte visuelle des explorations
  - Timeline horizontale scrollable
  - Chaque visite = un point colore
  - Hover un point = resume de la session
- Opt-in "Reveler votre signal" pour sync cloud

### C4 — Error boundaries
- `error.tsx` global : message poetique + lien retour
- Error boundary par section (monde, produit)

**Fichiers** : `not-found.tsx`, `error.tsx`, `archives/page.tsx`, `signal/page.tsx`, `useSignalStore.ts`

---

## Phase D : Micro-Interactions & Polish

> Les 1000 details qui font la difference entre "bien" et "legendaire".

### D1 — Boutons typographiques
- `TypewriterText.tsx` : composant reutilisable pour les swaps de texte lettre par lettre
- Tous les CTA utilisent ce composant
- Son de clavier mecanique discret sur chaque lettre (si son active)

### D2 — Easter egg
- Dans le monde ARCANE, le Gant Spectre (piece cachee, isHidden: true)
- Apparait seulement apres : 5+ minutes d'exploration + son active + avoir hover 3+ produits
- Quand il apparait : flash subtil, son unique, la forme est differente des autres (plus etheree)
- Un seul exemplaire mondial (compteur cote serveur, futur)

### D3 — Transitions raffinees
- `WorldTransition.tsx` : morph entre le portail et le monde (pas un cut)
- Les particules du portail se transforment en les AlienForms du monde
- Le noir du portail fade vers le bleu profond du monde ARCANE

### D4 — Curseur contextuel ameliore
- Sur les produits : le curseur grandit et prend la couleur du produit
- Sur les textes : petit et precis
- Sur le checkout : curseur standard (precision necessaire pour les inputs)
- Trainee qui change de couleur selon la zone

---

## Phase E : Mobile

> Pas du responsive. Un produit parallele.

### E1 — Navigation gyroscope
- `GyroscopeController.ts` : incliner le telephone = se deplacer dans le monde
- Double-tap = s'approcher du produit le plus proche
- Permission HTTPS + user consent

### E2 — Haptics
- `HapticsManager.ts` : patterns de vibration par type de produit
  - Outerwear → vibration longue, profonde
  - Tops → vibration courte, douce
  - Accessories → tap rapide
- Se declenche au hover d'un produit en mobile

### E3 — Layout mobile distinct
- Portrait : 3D en haut (60vh), panel produit en bas (scroll)
- Tous les touch targets >= 44px
- Swipe horizontal pour changer de coloris
- Swipe vertical pour naviguer la story

### E4 — Performance mobile
- LOD agressif : moins d'AlienForms (15 au lieu de 35), moins de dust (200 au lieu de 500)
- Spikes reduits par forme
- Bloom desactive sur mobile
- Detection GPU capabilities → adapter la qualite automatiquement

**Fichiers** : `GyroscopeController.ts`, `HapticsManager.ts`, `useGyroscope.ts`, `useHaptics.ts`, modifier `ArcaneWorld.ts`, `WorldCanvas.tsx`

---

## Phase F : Performance & Accessibilite

### F1 — Code splitting
- Lazy-load du monde 3D (le portail charge d'abord, le monde se charge en background)
- Lazy-load des collections (FERRO, OSSATURE chargees a la demande)
- Dynamic import de Tone.js (pas charge si son desactive)

### F2 — Optimisation 3D
- GPU memory tracking : `renderer.info.memory` en dev
- Dispose agressif des mondes non-visibles
- Instance count monitoring
- LOD system : reduire la complexite des AlienForms en fonction de la distance camera

### F3 — Accessibilite complete
- `prefers-reduced-motion` : zero animation, images statiques, navigation par liste
- `prefers-contrast` : texte blanc pur sur noir pur, bordures visibles
- Navigation clavier dans le monde 3D : Tab = cycler les produits, Enter = ouvrir, Escape = retour
- Aria-live regions : "Vous explorez la zone Nord de la collection ARCANE"
- Skip-to-content

### F4 — SEO & Meta
- OpenGraph images par produit
- Schema.org Product markup
- Sitemap dynamique
- Meta descriptions par page

### F5 — Audit Lighthouse
- Cible : Performance > 85, Accessibility > 90 desktop
- Cible : Performance > 60, Accessibility > 90 mobile

**Fichiers** : modifier la plupart des fichiers existants, `AccessibilityPanel.tsx`, `scripts/optimize-models.ts`

---

## Phase G : Deploiement Production

### G1 — Infrastructure
- Vercel deploy avec edge functions
- CDN pour assets 3D (images, futurs modeles .glb)
- Environment variables production

### G2 — Monitoring
- Sentry pour error tracking
- Web Vitals reporting
- Custom GPU performance metrics

### G3 — CI/CD
- GitHub Actions : lint + type-check + build sur chaque PR
- Preview deployments sur chaque branche

### G4 — DNS & SSL
- Domaine void-fashion.com (ou equivalent)
- SSL A+ rating
- Headers securite (CSP, HSTS)

---

## Collections Futures (Post-Launch)

### FERRO — "Le metal se souvient de la chaleur."
- Univers : surfaces metalliques liquides, reflets anisotropiques
- Palette : rouille `#B45309`, cuivre, or bruni
- Ambiance sonore : resonance metallique, forge, battements sourds
- AlienForms specifiques : formes plus angulaires, moins organiques

### OSSATURE — "Ce qui reste quand tout est parti."
- Univers : structures osseuses, architectures minerales
- Palette : blanc os `#F5F0EB`, gris cendre, noir profond
- Ambiance sonore : craquements, vent, silence
- AlienForms specifiques : formes elongees, fragiles, presque transparentes

---

## Timeline Estimee

| Phase | Nom | Duree | Impact |
|-------|-----|-------|--------|
| A | Pages Produit | 2 sem | Critique — e-commerce fonctionnel |
| B | Audio | 2 sem | Wow — transforme l'experience |
| C | Pages manquantes | 1.5 sem | Completude — site navigable |
| D | Micro-interactions | 1 sem | Polish — les details legendaires |
| E | Mobile | 2 sem | Reach — 60%+ du trafic |
| F | Perf & A11y | 1.5 sem | Qualite — scores Lighthouse |
| G | Deploiement | 1 sem | Live — le monde peut voir |

**Total : ~11 semaines pour un site complet, live, et legendaire.**

Phases A et B peuvent se chevaucher. C et D aussi. E en parallele de F.
Chemin critique realiste : **8-9 semaines**.
