# VOID — Le Site de Vêtements du Futur
### *"Un portail. Pas un site."*

***

> **Concept Core :** VOID n'est pas un e-commerce. C'est une **expérience sensorielle multidimensionnelle** où chaque interaction redéfinit ce que signifie acheter un vêtement en ligne. À côté, huly.io, c'est un post-it collé sur un frigo.

***

## 01 — Vision Globale & Philosophie DA

### Le Principe Fondateur : "Wear the World"
Le site repose sur une idée centrale radicale : **le vêtement n'existe pas en dehors du monde qu'il crée autour de toi**. L'achat d'une pièce n'est pas une transaction — c'est l'entrée dans un univers. Chaque collection est un biome visuel, sonore et tactile distinct.

La direction artistique s'inspire directement de la tension entre **Atmos de Leeroy** (immersion cinématique, sound design narratif, l'expérience comme voyage) et **Obsidian Assembly** (discrétion brutale, typographie architecturale, l'information révélée par strates) — un équilibre entre le too-much assumé et le rien qui dit tout.[^1]

### Palette & Identité Visuelle
- **Fond** : Noir absolu `#000000` — la toile. Tout émerge du vide, rien n'est posé dessus
- **Accents** : Un seul spectre chromatique par collection — jamais neutral, jamais sage. Exemple : `Collection ARCANE` → magenta froid `#C026D3`. `Collection FERRO` → rouille métallique `#B45309`
- **Typographie** : Deux fontes seulement. Un serif display ultra-condensé (style Acumin Variable, corps 200–400px) pour les titres qui **cassent la grille**. Un monospace minimaliste pour tout le fonctionnel — les prix, les tailles, les labels techniques
- **Motion Language** : Tout bouge comme si la gravité était facultative. Les éléments **flottent, dérivent, respirent** — jamais de `ease-in-out` classique, tout est `custom cubic-bezier` avec des rebonds impossibles

***

## 02 — Architecture Narrative : La Rupture Totale avec le E-Commerce Classique

### Abandon du Paradigme "Grille de Produits"
Il n'existe **aucune page catalogue**. Aucune grille. Aucun filtre. L'utilisateur ne browse pas — il **explore**. La navigation est spatiale, non-linéaire, mémorielle.

**Structure de Navigation :**
```
ENTRÉE (Portail)
    │
    ├── MONDE (Collection active — environnement 3D immersif)
    │       ├── ZONES (sous-univers thématiques)
    │       │       └── PIÈCE (product page)
    │       └── RITUEL (look-book interactif)
    │
    ├── ARCHIVES (collections passées — musée interactif)
    │
    └── SIGNAL (profil utilisateur + historique sensoriel)
```

### Le Scroll comme Dimension Temporelle
Inspiré de l'approche scrollytelling poussée à l'extrême, le scroll sur VOID ne fait pas défiler du contenu — il **fait voyager dans le temps de la collection**. La progression de 0% à 100% d'une page = une narration complète, du concept à la matière jusqu'à la production.[^2]

Technologies mobilisées : **GSAP ScrollTrigger + Lenis smooth scroll** pour un scroll qui donne l'impression que la page est un film projeté.[^3][^1]

***

## 03 — La Page d'Entrée : Le Portail

### Expérience de Chargement (Anti-Loading Screen)
Pas de spinner. Pas de barre. À la place : pendant le chargement des assets WebGPU, **un texte unique apparaît lettre par lettre**, en monospace, qui dit quelque chose sur la collection. Un fragment de manifeste. Le chargement devient la première lecture.[^4][^5]

### L'Interface Ambiante
Dès l'entrée, l'utilisateur est plongé dans un **environnement 3D basse fréquence** rendu en WebGPU via Three.js r171+ — pas un carousel, pas un hero banner. Une matière qui respire. Exemples selon collection :[^6]

- `ARCANE` → Nuage de particules de tissu en suspension, réagissant au mouvement de la souris comme un fluide magnétique
- `FERRO` → Surface de métal liquide, anisotrope, qui se plisse sous le curseur comme une nappe d'eau mercure
- `OSSATURE` → Structures osseuses architecturales qui se réassemblent en pièces vestimentaires au fil du scroll

Le tout tourne à **60fps constant** grâce aux compute shaders WebGPU qui gèrent les effets de lumière, réflexion et simulation de tissu directement sur GPU — sans chauffer le laptop (adieu WebGL).[^7]

### Son Ambiant Adaptatif
Inspiré de la recherche sur les soundscapes en retail, VOID génère un **paysage sonore procédural** — pas une playlist, mais un moteur audio génératif (Web Audio API + Tone.js) qui compose en temps réel selon :[^8][^9]
- La position de la souris dans l'espace 3D
- L'heure locale de l'utilisateur (ambiance nocturne vs diurne)
- La collection active

Le son ne s'active jamais sans consentement. Un micro-geste (hover sur l'icône son) suffit, accompagné d'un texte : *"Entrer dans la fréquence."*

***

## 04 — La Page Produit : Redéfinir ce qu'est une "Fiche Produit"

### Aucun Fond Blanc. Aucune Photo Produit Classique.
La pièce vit dans **son monde naturel** — pas sur fond blanc. Un manteau est photographié dans une tempête de sable reconstituée en 3D. Un t-shirt vit dans une jungle de pixels organiques.

### Le Viewer 3D Immersif
Utilisant **WebGL/Three.js avec simulation de tissu en temps réel** — cloth simulation via MeshPhysicalMaterial avec maps de normal, roughness, ambient occlusion et transmission — la pièce est visible en 3D interactif :[^10]
- **Rotation** : drag naturel
- **Zoom** : scroll dans la vue 3D (isolé du scroll page via gestion Lenis/iframe)
- **Matière** : le tissu réagit au mouvement, les plis bougent, la lumière change selon l'angle
- **Coloris** : changement de coloris sans rechargement — shader swap instantané

### Le Try-On Spatial (La Feature WTF)
Via la caméra du device (consentement explicite) : **body tracking temps réel** avec MediaPipe + Three.js. La pièce se pose sur le corps de l'utilisateur en AR web natif — pas une app, pas un QR code. Directement dans le browser. La simulation de tissu s'ajuste aux proportions détectées.[^11][^12]

Sur desktop sans caméra : un **avatar morphable** — l'utilisateur entre sa taille et son poids, l'avatar 3D se génère et porte la pièce.

### Storytelling de la Matière
En dessous du viewer 3D, une **séquence scrollytelling**  raconte la vie du tissu :[^2]
1. La fibre brute (image macro en plein écran)
2. Le processus de tissage (animation particules → structure textile)
3. La main qui coupe (vidéo, 3 secondes, loop)
4. La pièce portée dans son monde

Tout déclenché au scroll, avec pinning GSAP et timing précis au pixel.[^3]

### Prix & Achat : Le Moment Frictionless
Le bouton "Acquérir" n'existe pas. À la place, après avoir navigué tout le storytelling, une **interface d'intention** apparaît :
- Choix de la taille via avatar (pas un dropdown)
- Animation de confirmation : la pièce "vient vers vous" depuis l'espace 3D
- Paiement en overlay minimaliste — le monde 3D continue en fond, légèrement flouté

***

## 05 — Le "Monde" (Collection Page) : L'Environnement Immersif Central

### Navigation Spatiale Non-Linéaire
Chaque collection est un **espace 3D navigable** à la première personne — pas de clic sur une grille, mais une déambulation dans un environnement thématique rendu en WebGPU. Pensez à l'univers de Atmos de Leeroy — une capsule spatiale navigable — mais appliqué à une collection mode.[^1][^7]

Exemple `Collection ARCANE` :
> L'utilisateur "flotte" dans une bibliothèque infinie de verre brisé, chaque shard reflétant une pièce de la collection. On s'approche d'un fragment, il grossit, devient la fiche produit. On recule, on revient au monde.

### Zones Sonores
Chaque zone du monde 3D a sa propre fréquence sonore — inspiré directement de la recherche sur les soundscapes en retail. S'approcher d'une pièce "outdoor" fait émerger des sons de vent. Une pièce "evening wear" révèle un piano généré procéduralement. Le son est spatial, en 3D audio (Web Audio API + HRTF).[^8]

### L'Easter Egg Permanent
Dans chaque monde, **une pièce est cachée** — pas référencée, pas visible immédiatement. Elle n'apparaît qu'après un certain comportement : avoir passé plus de 7 minutes dans le monde, avoir écouté le son, avoir zoomé sur un détail précis. Elle est exclusive, en quantité unique. Un seul exemplaire mondial.

***

## 06 — Le Profil "SIGNAL" : L'IA Comportementale

### Pas de Compte. Une Empreinte.
VOID ne demande pas de création de compte classique. L'utilisateur existe via son **empreinte comportementale** — patterns de navigation, zones visitées, durées d'immersion, sons activés. Un hash anonymisé, stocké localement d'abord, puis synchronisé si l'utilisateur choisit de "révéler son signal".

### Recommandations Basées sur le Comportement Sensoriel
L'algorithme ne recommande pas sur la base des achats passés — mais sur **comment l'utilisateur navigue** : vitesse de déplacement dans les mondes 3D, textures sur lesquelles il s'attarde, fréquences sonores qu'il garde actives le plus longtemps. L'IA construit un **profil sensoriel**, pas un profil d'achat.[^13]

### La "Mémoire" des Collections Visitées
Dans SIGNAL, une **carte temporelle** montre les mondes visités, le temps passé, les pièces effleurées. Pas un historique de commandes — une **biographie visuelle** de ta relation à la marque. Rendu en WebGL, navigable.

***

## 07 — La Stack Technique : Cauchemar Doux pour Devs

### Frontend Core
| Couche | Technologie | Pourquoi |
|--------|------------|---------|
| Rendu 3D | **Three.js r171+ / WebGPU Renderer** | WebGPU natif dans tous les browsers majeurs depuis nov. 2025[^5], 2-3x plus performant que WebGL[^14] |
| Animation | **GSAP 4 + ScrollTrigger + Lenis** | Scroll buttery à 60fps, animations timeline précises au pixel[^1][^3] |
| Framework | **Next.js 15 (App Router)** | Streaming SSR, React Server Components pour perf initiale |
| 3D Cloth Sim | **Three.js MeshPhysicalMaterial + custom shaders** | Simulation tissu temps réel avec normal/roughness/AO maps[^10] |
| AR Try-On | **MediaPipe Pose + Three.js overlay** | Body tracking web natif, 0 app[^12] |
| Audio | **Tone.js + Web Audio API (HRTF spatial)** | Son génératif 3D, pas de playlist[^8] |
| State | **Zustand + custom WebGL state manager** | État du monde 3D synchronisé avec UI React |
| Particles | **Custom WGSL Compute Shaders** | GPU-side particle systems pour les environnements ambiants[^7] |

### Complexité Estimée
- **Équipe minimum** : 1 Creative Director, 2 WebGL/Three.js Engineers (seniors), 1 Shader Writer (GLSL/WGSL), 2 UI Engineers (React/GSAP), 1 Sound Designer, 1 3D Artist, 1 Motion Designer → **8 personnes minimum, 12-18 mois de dev**
- **Budget estimatif** : 800K€ – 1.5M€ pour la V1 complète
- **Infrastructure** : CDN edge (Vercel/Cloudflare) pour les assets 3D, streaming des environnements par chunks, lazy-loading des shaders

### Points de Rupture Technique (les trucs qui font pleurer)
1. **Cloth simulation + WebGPU compute + AR tracking simultanés** → budget GPU du device explosé sans optimisation draconienne
2. **Sync audio spatial + position 3D** → latence Web Audio API sur Safari iOS encore capricieuse
3. **Body tracking AR en mobile** → frame rate à gérer avec WebWorkers
4. **State management de la navigation spatiale non-linéaire** → pas de router classique, architecture custom complète
5. **Accessibility** → toute cette beauté doit rester accessible (WCAG 2.2 AA minimum) → `prefers-reduced-motion`, mode alto-contraste, navigation clavier dans un monde 3D

***

## 08 — Micro-Interactions : Les 1000 Détails qui Rendent Fou

### Le Curseur
Pas de curseur système. Un **orbe lumineux** dont le radius et l'opacité varient selon le contexte — petit et précis sur les textes, large et diffus dans les espaces 3D vides. Il laisse une **traînée de lumière** qui persiste 200ms (canvas overlay CSS `pointer-events: none`).

### Le Hover sur les Pièces
Inspiré directement de huly.io poussé à l'extrême : hoverer une pièce dans le monde 3D ne l'isole pas — **le monde entier se réorganise autour d'elle**. Les autres pièces s'éloignent doucement. La lumière se focalise. Le son se mono-ise sur la fréquence de cette pièce.[^15]

### Les Transitions de Page
Il n'y a pas de transitions de page. **Il n'y a pas de pages**. Le DOM ne se recharge jamais. Tout est dans une SPA avec transitions GSAP entre "états du monde" — chaque nouvel état est une morph animation du précédent. La pièce qu'on regardait ne disparaît pas, elle se transforme en l'élément suivant.

### Les Boutons
Aucun bouton ne ressemble à un bouton. Chaque CTA est une **formation typographique** — un mot ou groupe de mots qui, au hover, révèlent leur fonction par un comportement : le texte "SE RAPPROCHER" remplace "VOIR LA PIÈCE" lettre par lettre, en monospace, avec un son de clavier mécanique discret (3dB max).

### Le 404
Une pièce de la collection flotte dans le vide complet. Aucune explication. Juste le vêtement, seul dans le noir, qui se décompose lentement en particules. Au bas, en minuscules : *"Cette page n'existe pas. Cette pièce, si."* — avec un lien vers le Monde.

***

## 09 — Mobile : Repenser Encore

### Portrait = Rituel
Sur mobile, l'expérience n'est pas une version "adaptée" du desktop — c'est un **mode distinct**. En portrait, l'accéléromètre du téléphone pilote la navigation dans les mondes 3D. **Incliner le device** = se déplacer. Taper deux fois = s'approcher d'une pièce.

### Gyroscope + AR
Le mode AR try-on est naturellement mobile-first. La caméra arrière place la pièce dans l'espace réel de l'utilisateur (WebXR + Three.js). La caméra avant fait le body tracking pour essayage sur soi.[^16][^11]

### Haptics
Sur iOS (Taptic Engine) et Android (vibration API) : **retour haptique contextuel**. Effleurer une matière en 3D déclenche un pattern de vibration différent selon le tissu — un pattern "satiné" n'est pas un pattern "denim".

***

## 10 — Direction Artistique : Inspirations Précises

| Référence | Ce qu'on prend | Ce qu'on pousse encore plus loin |
|-----------|---------------|----------------------------------|
| **Atmos / Leeroy** | Immersion cinématique, voyage sensoriel complet, son narratif[^1] | On y ajoute l'e-commerce — le voyage mène à un achat sans friction |
| **Noomo Agency** | 3D storytelling, WebGL, craft narratif, cinematic brand[^1] | On applique à la mode, chaque collection = un projet Noomo distinct |
| **Obsidian Assembly** | Typographie architecturale, révélation progressive, mystère intentionnel | On systématise l'easter egg et l'information stratifiée |
| **SOM / drinksom.eu** | Rituel > produit, copywriting poétique-fonctionnel, scroll séquentiel | On transpose "le rituel" à chaque pièce de vêtement |
| **Radiance** | Brand ecosystem thinking, IA intégrée dès la conception | On pousse le profil sensoriel comme cœur du système IA |
| **Toyota JMS 2025** | Navigation spatiale en monde 3D, WebGL haute performance | On y ajoute la dimension commerciale et les micro-sons |

***

## 11 — Exemple Concret : Scénario d'Usage Complet

> **Marie, 28 ans, Lyon. 23h47.**

Elle ouvre le site. Fond noir. Une particule de tissu traverse l'écran de gauche à droite. Lentement. Le site charge ses assets WebGPU en silence — 3 secondes — pendant lesquelles 8 mots d'un manifeste s'écrivent : *"Ce qui couvre le corps devrait raconter le monde."*

Le monde `ARCANE` s'ouvre. Elle est dans un espace de verre brisé, chaque shard suspendu. Sa souris fait onduler l'ensemble. Elle active le son — un drone de basse fréquence en 3D spatial commence, avec des tintements cristallins à sa droite.

Elle dérive vers un fragment qui pulse doucement. Elle s'en approche. Le monde se réorganise autour de lui. C'est une veste. Pas de prix visible encore. Elle scroll — le tissu se décompose en fibres, se retisse, est coupé par des mains, est porté dans un désert à l'aube. Elle est à la fiche produit sans l'avoir cherchée.

Elle active la caméra. La veste apparaît sur elle. La simulation de tissu adapte les tombés à ses épaules. Elle tourne — la lumière de son appartement (estimée par l'algo selon la balance des couleurs de la caméra) colore le rendu.

Elle choisit sa taille via l'avatar morphé. Elle clique sur *"EMPORTER"*. La veste "vol" vers l'écran depuis le monde 3D. Le paiement s'ouvre en overlay — le monde continue de respirer en fond. 3 champs, Apple Pay disponible. 12 secondes pour payer.

À 23h52, le site lui envoie (si elle a partagé son email) non pas une confirmation d'achat, mais **une lettre** — un texte sur la collection, sur la pièce qu'elle a choisie, sur le monde qu'elle vient de traverser.

***

## 12 — Ce qui Rendrait ce Site Légendaire

1. **Zéro grille de produits** — rupture totale avec l'UX e-commerce établie[^17]
2. **WebGPU full stack** — premier site de mode à tourner nativement sur WebGPU en production[^5][^14]
3. **Son génératif** — pas de musique de fond, une composition temps réel[^9][^8]
4. **Navigation spatiale** — un monde à explorer, pas un catalogue à scroll[^18]
5. **AR try-on natif browser** — sans app, sans QR, directement dans le tab[^16]
6. **Profil sensoriel IA** — recommandations basées sur le comportement, pas les achats[^19]
7. **Haptique fashion** — différents patterns de vibration par type de tissu
8. **Easter eggs exclusifs** — une pièce cachée par monde, un seul exemplaire mondial
9. **Le 404 comme expérience** — même les erreurs sont narratives
10. **Mobile = rituel distinct** — pas du responsive, un produit parallèle

***

*VOID n'est pas un projet de site web. C'est un projet de redéfinition de ce que signifie vendre et acheter un vêtement dans un monde entièrement médiatisé par l'écran. La complexité technique n'est pas une fin — elle est au service d'un seul objectif : faire oublier qu'il y a un écran.*

---

## References

1. [Creating Immersive Web Experiences with GSAP, WebGL ... - Gridonic](https://gridonic.ch/en/blog/creating-immersive-web-experiences-with-gsap-webgl-and-three-js) - A no-code/low-code 3D design tool that integrates with WebGL and Three.js, making interactive 3D des...

2. [An introduction to scrollytelling - Shorthand](https://shorthand.com/the-craft/an-introduction-to-scrollytelling/index.html) - Today, scrollytelling is used to tell all manner of powerful, experiential stories, using leading we...

3. [Every Developer Needs to Know This Scroll Trick (GSAP + Lenis)](https://www.youtube.com/watch?v=UaaUmPdDS1g) - This website blew my mind. So I recreated it from scratch. follow.art won Site of the Day on Awwward...

4. [WebGPU: New graphics and compute possibilities beyond WebGL](https://ics.media/en/entry/230426/) - WebGPU became available in Chrome and Edge 113 (May 2023), and Safari 26.0 (September 2025) · By dir...

5. [WebGPU Hits Critical Mass: All Major Browsers Now Ship It](https://www.webgpu.com/news/webgpu-hits-critical-mass-all-major-browsers/) - Chrome, Firefox, Safari, and Edge all ship WebGPU by default. Eight years of spec work finally pays ...

6. [What's New in Three.js (2026): WebGPU, New Workflows & Beyond](https://www.utsubo.com/blog/threejs-2026-what-changed) - The Three.js landscape shifted in 2025-2026. WebGPU on every browser, new dev workflows, and applica...

7. [From Garage to Browser: Forged.build and the WebGPU Revolution](https://tympanus.net/codrops/2025/10/20/from-garage-to-browser-forged-build-and-the-webgpu-revolution/) - Forged.build reimagines what a studio website can be, turning it from a static showcase into a livin...

8. [Creating an immersive retail experience through sound - TechHQ](https://techhq.com/news/sound-technology-retail-spatial/) - To create an immersive retail experience, some retailers are utilizing sound technology to enable a ...

9. [Immersive Audio Transforms the Retail Experience - Total Retail](https://www.mytotalretail.com/article/immersive-audio-transforms-the-retail-experience-at-the-speed-of-sound/) - With this type of immersive audio, retailers can tailor experiences to specific areas within the sto...

10. [Building High-Performance Virtual Try-On Systems with WebGL and ...](https://dev.to/mpoiiii/building-high-performance-virtual-try-on-systems-with-webgl-and-threejs-technical-implementation-b19) - Building High-Performance Virtual Try-On Systems with WebGL and Three.js ... WebGL is a JavaScript A...

11. [Augmented Reality Clothes Fitting Web App Using Three.js & Posenet](https://www.academia.edu/79491772/Augmented_Reality_Clothes_Fitting_Web_App_Using_Three_js_and_Posenet) - We have developed a web-application that allows potential customers of fashion ecommerce to virtuall...

12. [Virtual Try-On Module for Clothing Using Augmented Reality (Web ...](https://discourse.threejs.org/t/virtual-try-on-module-for-clothing-using-augmented-reality-web-based/72476) - This is a web-based application. I want to utilize technologies such as MediaPipe, Canvas, and Three...

13. [The future of retail: personalised AI-driven customer 'extra- ...](https://digitalisationworld.com/blogs/55552/the-future-of-retail-personalised-ai-driven-customer-extra-periences) - The future of retail lies in customer-centric applications of smart technology, artificial intellige...

14. [Unlocking the power of WebGL and WebGPU - Wishtree Technologies](https://wishtreetech.com/blogs/digital-product-engineering/unlocking-the-power-of-webgl-and-webgpu-the-zero-install-enterprise/) - By 2026, WebGPU has ~70% browser support across major desktop browsers. ... WebGL to WebGPU: The nex...

15. [Look at the $86K Site Design of Huly.io | UI Insights - YouTube](https://www.youtube.com/watch?v=mYsuk7JYmYY) - Site link - https://huly.io/ Twitter Post - https://x.com/alex_barashkov/status/1801219973236342910 ...

16. [How AR and VR Are Transforming E-commerce in 2025](https://www.techverx.com/how-ar-vr-transforming-ecommerce-in-2025/) - AI avatars could soon become your virtual shopping assistants or influencers inside a VR store, guid...

17. [Top Web Design Trends for 2026 | Figma](https://www.figma.com/resource-library/web-design-trends/) - Trend 1: 3D and immersive elements · Trend 2: Experimental navigation · Trend 3: Vibrant color palet...

18. [Top Web Design Trends to Watch in 2026 for Higher Conversions](https://www.pixlogix.com/web-design-trends-2026/) - See what's new in web design for 2026. Explore trends like AI, motion UI, dark mode, and 3D experien...

19. [AI and ML in e-commerce. Strategies, trends, and future ...](https://www.mindtheproduct.com/ai-and-ml-in-e-commerce-strategies-trends-and-future-insights/) - In this article, Iana Parshina explores how AI is transforming e-commerce with personalisation, auto...

