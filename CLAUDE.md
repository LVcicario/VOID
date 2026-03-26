# VOID — Project Bible

> *"Un portail. Pas un site."*

VOID is an immersive sensory fashion e-commerce portal. It is NOT a traditional
e-commerce site. There is no product grid, no catalog page, no filters. Users
explore 3D worlds (collections), discover products spatially, and purchase
through narrative-driven interactions. Every interaction — scroll, hover,
movement — is an authored sensory experience.

## Philosophy

1. The garment does not exist outside the world it creates around you
2. Purchasing is entering a universe, not completing a transaction
3. Every pixel, every sound, every frame serves immersion
4. Performance is non-negotiable: 60fps constant
5. Accessibility is non-negotiable: WCAG 2.2 AA minimum
6. Mobile is a distinct ritual, not a shrunken desktop

---

## Tech Stack (Pinned Versions)

| Layer | Package | Version | Purpose |
|-------|---------|---------|---------|
| Framework | `next` | ^16.2 | App Router, RSC, Turbopack, streaming SSR |
| React | `react` / `react-dom` | ^19 | UI layer |
| Language | `typescript` | ^5.7 | Strict mode always |
| 3D Renderer | `three` | ^0.183 | WebGPU renderer (import from `three/webgpu`) |
| Animation | `gsap` | ^3.14 | Timeline, ScrollTrigger, SplitText, Flip |
| Smooth Scroll | `lenis` | ^1.3 | Buttery scroll, synced with ScrollTrigger |
| Audio | `tone` | ^15 | Generative audio synthesis |
| Spatial Audio | Web Audio API (native) | — | PannerNode + HRTF for 3D positional sound |
| AR / Pose | `@mediapipe/tasks-vision` | latest | Pose landmark detection for try-on |
| State | `zustand` | ^5.0 | Lightweight reactive state |
| Styling | `tailwindcss` | ^4.2 | CSS-first config, dark-first theme |
| Linting | `eslint` + `@next/eslint-plugin` | latest | Next.js recommended + strict TS rules |
| Formatting | `prettier` | latest | With tailwind plugin |
| Bundler | Turbopack (built into Next 16) | — | Default dev + build |

### Important: WebGPU Import Pattern

Always import Three.js via the WebGPU entry point. This provides automatic
WebGL 2 fallback:

```ts
import * as THREE from 'three/webgpu'
```

Never use `import * as THREE from 'three'` directly in rendering code.

### Important: TSL Over Raw WGSL

Prefer Three Shader Language (TSL) for materials and visual effects. TSL
compiles to both WGSL (WebGPU) and GLSL (WebGL fallback). Use raw WGSL only
for compute shaders where TSL does not yet have coverage.

---

## Directory Structure

```
void/
├── CLAUDE.md                          # This file
├── ROADMAP.md                         # Phased implementation plan
├── next.config.ts                     # Next.js configuration
├── tsconfig.json                      # TypeScript strict config
├── package.json
├── .env.local                         # Local secrets (never committed)
├── .env.example                       # Template for env vars
├── .gitignore
├── .eslintrc.json
├── .prettierrc
│
├── public/
│   ├── fonts/                         # Self-hosted font files
│   │   ├── display/                   # Serif display ultra-condensed
│   │   └── mono/                      # Monospace functional
│   ├── audio/                         # Static audio samples (impulse responses, one-shots)
│   │   └── ir/                        # HRTF impulse response files
│   ├── models/                        # Pre-built 3D models (.glb, .gltf)
│   │   ├── garments/                  # Product 3D scans
│   │   └── environments/              # World environment meshes
│   ├── textures/                      # Shared textures (normal, roughness, AO maps)
│   ├── og/                            # Open Graph images
│   └── manifest.json
│
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── layout.tsx                 # Root layout (fonts, providers, cursor)
│   │   ├── page.tsx                   # ENTREE — the portal
│   │   ├── loading.tsx                # Manifesto loading experience
│   │   ├── not-found.tsx              # 404 — decomposing garment
│   │   ├── error.tsx                  # Global error boundary
│   │   ├── globals.css                # Tailwind directives, CSS vars, base resets
│   │   │
│   │   ├── monde/                     # /monde — active collection world
│   │   │   ├── layout.tsx             # World shell (3D canvas, audio context)
│   │   │   ├── page.tsx               # World entry — 3D environment
│   │   │   ├── [zoneSlug]/            # /monde/:zoneSlug — zone sub-universe
│   │   │   │   ├── page.tsx
│   │   │   │   └── [pieceSlug]/       # /monde/:zoneSlug/:pieceSlug — product
│   │   │   │       └── page.tsx
│   │   │   └── rituel/                # /monde/rituel — interactive lookbook
│   │   │       └── page.tsx
│   │   │
│   │   ├── archives/                  # /archives — past collections museum
│   │   │   ├── page.tsx
│   │   │   └── [collectionSlug]/
│   │   │       └── page.tsx
│   │   │
│   │   ├── signal/                    # /signal — user sensory profile
│   │   │   └── page.tsx
│   │   │
│   │   └── api/                       # API routes
│   │       ├── checkout/
│   │       │   └── route.ts
│   │       ├── signal/
│   │       │   └── route.ts
│   │       └── collection/
│   │           └── route.ts
│   │
│   ├── engine/                        # 3D engine (framework-agnostic, ZERO React)
│   │   ├── core/
│   │   │   ├── Engine.ts              # Main engine singleton — init, loop, dispose
│   │   │   ├── Renderer.ts            # WebGPU renderer setup + fallback
│   │   │   ├── Scene.ts               # Scene graph manager
│   │   │   ├── Camera.ts              # Camera rig (orbital, first-person, cinematic)
│   │   │   ├── Clock.ts               # Frame-accurate timing
│   │   │   ├── InputManager.ts        # Mouse, touch, keyboard, gyroscope input
│   │   │   ├── ResourceLoader.ts      # Asset loading with progress tracking
│   │   │   └── Disposer.ts            # GPU resource cleanup registry
│   │   │
│   │   ├── world/
│   │   │   ├── World.ts               # Base world class (abstract)
│   │   │   ├── WorldManager.ts        # World lifecycle (load, transition, unload)
│   │   │   ├── Zone.ts                # Sub-universe within a world
│   │   │   └── collections/           # Collection-specific worlds
│   │   │       ├── ArcaneWorld.ts     # ARCANE — glass shards, magnetic fluid
│   │   │       ├── FerroWorld.ts      # FERRO — liquid metal, mercury surface
│   │   │       └── OssatureWorld.ts   # OSSATURE — bone architecture
│   │   │
│   │   ├── objects/
│   │   │   ├── GarmentViewer.ts       # 3D product viewer (rotate, zoom, material swap)
│   │   │   ├── ClothSimulator.ts      # Real-time cloth physics
│   │   │   ├── ParticleField.ts       # GPU particle system (compute shader)
│   │   │   ├── LiquidSurface.ts       # Fluid / mercury surface object
│   │   │   └── EnvironmentProbe.ts    # Lighting probe for PBR
│   │   │
│   │   ├── shaders/
│   │   │   ├── tsl/                   # Three Shader Language materials
│   │   │   │   ├── cloth.tsl.ts       # Cloth material with dynamic normal maps
│   │   │   │   ├── glass.tsl.ts       # Refractive glass shards
│   │   │   │   ├── mercury.tsl.ts     # Anisotropic liquid metal
│   │   │   │   ├── particle.tsl.ts    # Particle material
│   │   │   │   └── portal.tsl.ts      # Portal entry effect
│   │   │   │
│   │   │   └── compute/               # Raw WGSL compute shaders
│   │   │       ├── particles.wgsl     # GPU particle physics
│   │   │       ├── cloth.wgsl         # Cloth simulation compute pass
│   │   │       └── fluid.wgsl         # Fluid dynamics compute pass
│   │   │
│   │   ├── camera/
│   │   │   ├── CinematicController.ts # Smooth camera paths for transitions
│   │   │   ├── OrbitController.ts     # Product view orbit
│   │   │   ├── FirstPersonController.ts # World exploration
│   │   │   └── GyroscopeController.ts # Mobile tilt navigation
│   │   │
│   │   ├── postprocessing/
│   │   │   ├── PostProcessingPipeline.ts
│   │   │   ├── BloomPass.ts
│   │   │   ├── ChromaticAberration.ts
│   │   │   └── DepthOfField.ts
│   │   │
│   │   └── ar/
│   │       ├── PoseTracker.ts         # MediaPipe pose detection wrapper
│   │       ├── GarmentOverlay.ts      # Project garment onto body landmarks
│   │       ├── AvatarGenerator.ts     # Morphable avatar from height/weight
│   │       └── CameraEstimator.ts     # Ambient light estimation from camera feed
│   │
│   ├── audio/                         # Audio engine (framework-agnostic, ZERO React)
│   │   ├── AudioEngine.ts             # Master audio context + Tone.js transport
│   │   ├── SoundscapeGenerator.ts     # Procedural ambient composition
│   │   ├── SpatialAudioManager.ts     # 3D positional audio (PannerNode + HRTF)
│   │   ├── ZoneSoundProfile.ts        # Per-zone audio configuration
│   │   ├── TimeOfDayModulator.ts      # Diurnal/nocturnal audio adaptation
│   │   └── HapticsManager.ts          # Vibration patterns per fabric type
│   │
│   ├── components/                    # React components
│   │   ├── canvas/                    # Components that host 3D canvases
│   │   │   ├── WorldCanvas.tsx        # Main 3D world viewport
│   │   │   ├── ProductCanvas.tsx      # Product viewer viewport
│   │   │   ├── ARCanvas.tsx           # AR try-on viewport
│   │   │   └── PortalCanvas.tsx       # Entry page ambient 3D
│   │   │
│   │   ├── ui/                        # Pure UI components (no 3D)
│   │   │   ├── Cursor.tsx             # Custom orb cursor with trail
│   │   │   ├── LoadingManifesto.tsx    # Letter-by-letter loading text
│   │   │   ├── SoundToggle.tsx        # "Entrer dans la frequence" consent
│   │   │   ├── SizeSelector.tsx       # Avatar-based size selection
│   │   │   ├── PaymentOverlay.tsx     # Minimal payment overlay
│   │   │   ├── NavigationOrb.tsx      # Spatial navigation indicator
│   │   │   ├── TypewriterText.tsx     # Letter-by-letter text animation
│   │   │   └── AccessibilityPanel.tsx # Reduced-motion, high-contrast toggles
│   │   │
│   │   ├── transitions/               # Page/state morph transitions
│   │   │   ├── WorldTransition.tsx    # Morph between world states
│   │   │   ├── ZoneTransition.tsx     # Zone entry/exit
│   │   │   └── ProductReveal.tsx      # Product page reveal from world
│   │   │
│   │   ├── scrollytelling/            # Scroll-driven narrative sections
│   │   │   ├── MaterialStory.tsx      # Fiber -> weave -> cut -> worn sequence
│   │   │   ├── ScrollSection.tsx      # Generic pinned scroll section
│   │   │   └── ProgressIndicator.tsx  # Scroll progress visualization
│   │   │
│   │   └── providers/                 # React context providers
│   │       ├── EngineProvider.tsx      # 3D engine context
│   │       ├── AudioProvider.tsx       # Audio engine context
│   │       ├── LenisProvider.tsx       # Smooth scroll context
│   │       ├── CollectionProvider.tsx  # Active collection data
│   │       └── AccessibilityProvider.tsx
│   │
│   ├── stores/                        # Zustand stores
│   │   ├── useEngineStore.ts          # 3D engine state (loading, fps, gpu info)
│   │   ├── useWorldStore.ts           # Active world, zone, camera position
│   │   ├── useAudioStore.ts           # Audio state (muted, volume, active zone)
│   │   ├── useNavigationStore.ts      # Current location in spatial navigation
│   │   ├── useCartStore.ts            # Cart and purchase intent
│   │   ├── useSignalStore.ts          # User behavioral fingerprint
│   │   └── useAccessibilityStore.ts   # Reduced motion, contrast preferences
│   │
│   ├── collections/                   # Collection data definitions (data-driven)
│   │   ├── types.ts                   # Collection, Zone, Piece type definitions
│   │   ├── registry.ts                # Collection registry (all collections)
│   │   ├── arcane/
│   │   │   ├── index.ts               # ARCANE collection definition
│   │   │   ├── zones.ts               # Zone definitions
│   │   │   ├── pieces.ts              # Product definitions
│   │   │   ├── soundscape.ts          # Audio configuration
│   │   │   └── theme.ts               # Color accent, typography overrides
│   │   ├── ferro/
│   │   │   ├── index.ts
│   │   │   ├── zones.ts
│   │   │   ├── pieces.ts
│   │   │   ├── soundscape.ts
│   │   │   └── theme.ts
│   │   └── ossature/
│   │       └── ...
│   │
│   ├── hooks/                         # Custom React hooks
│   │   ├── useEngine.ts               # Access engine instance
│   │   ├── useWorld.ts                # Access current world
│   │   ├── useScrollTrigger.ts        # GSAP ScrollTrigger setup + cleanup
│   │   ├── useLenis.ts                # Lenis scroll instance
│   │   ├── useAudio.ts                # Audio engine access
│   │   ├── useSpatialAudio.ts         # Position-based audio
│   │   ├── useGyroscope.ts            # Device orientation
│   │   ├── useHaptics.ts              # Vibration API
│   │   ├── useMediaQuery.ts           # Responsive + reduced-motion detection
│   │   ├── useGPUCapabilities.ts      # WebGPU feature detection
│   │   └── useIntersection.ts         # Intersection Observer
│   │
│   ├── lib/                           # Pure utility functions
│   │   ├── math.ts                    # Lerp, clamp, remap, easing functions
│   │   ├── cubicBezier.ts             # Custom easing curve definitions
│   │   ├── color.ts                   # Color manipulation for collection themes
│   │   ├── gpu.ts                     # WebGPU capability detection
│   │   ├── haptics.ts                 # Vibration pattern definitions per fabric
│   │   ├── time.ts                    # Time-of-day utilities
│   │   ├── analytics.ts               # Behavioral signal capture
│   │   └── constants.ts               # Global constants
│   │
│   └── types/                         # Global TypeScript types
│       ├── engine.d.ts                # 3D engine types
│       ├── audio.d.ts                 # Audio system types
│       ├── collection.d.ts            # Collection data model types
│       ├── navigation.d.ts            # Spatial navigation types
│       ├── signal.d.ts                # User behavioral profile types
│       └── global.d.ts                # Ambient declarations (WebGPU, etc.)
│
├── scripts/                           # Build and tooling scripts
│   ├── optimize-models.ts             # GLTF optimization pipeline (Draco, KTX2)
│   ├── generate-textures.ts           # Texture atlas generation
│   └── validate-collections.ts        # Validate collection data schemas
│
└── docs/                              # Architecture documentation
    ├── ARCHITECTURE.md
    ├── ADDING_A_COLLECTION.md
    ├── SHADER_GUIDE.md
    └── AUDIO_GUIDE.md
```

---

## Coding Conventions

### TypeScript

- Strict mode always (`strict: true` in tsconfig)
- No `any` — use `unknown` + type narrowing
- Prefer `interface` for object shapes, `type` for unions/intersections
- All functions must have explicit return types
- Use `readonly` for immutable data structures
- Use `satisfies` operator for type-safe configuration objects
- Barrel exports (`index.ts`) only at module boundaries, not within modules

### React Components

- All components are function components
- Use `'use client'` directive only when the component needs browser APIs
- Default to React Server Components; opt into client only when required
- Props interfaces named `{ComponentName}Props`
- No default exports except for `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx` (Next.js convention)
- Named exports for all other components
- Co-locate component-specific types in the same file
- Cleanup pattern: always use `useEffect` return for disposal, or `useGSAP` for animations

### Three.js / Engine Code

- Engine code is framework-agnostic: NO React imports in `src/engine/` or `src/audio/`
- Engine communicates with React via Zustand stores and event emitters
- All GPU resources must register with `Disposer` for cleanup
- Use `renderer.info.memory` to detect leaks during development
- Target under 100 draw calls per frame
- Use instancing for repeated geometry (particles, environment objects)
- All textures must use KTX2 compression in production
- All models must use Draco compression
- Camera transitions use `CinematicController` with custom cubic-bezier easing

### Shaders

- TSL files use `.tsl.ts` extension (they are TypeScript files using the TSL API)
- Raw WGSL compute shaders use `.wgsl` extension
- Every shader has a header comment describing its purpose, inputs, and outputs
- Shader uniform names use camelCase
- Bind group 0 = per-frame data (time, resolution, camera)
- Bind group 1 = per-object data (transform, material params)
- Bind group 2 = per-pass data (compute input/output buffers)

### Naming Conventions

| Entity | Convention | Example |
|--------|-----------|---------|
| Files (component) | PascalCase.tsx | `WorldCanvas.tsx` |
| Files (module) | PascalCase.ts | `AudioEngine.ts` |
| Files (hook) | camelCase.ts | `useEngine.ts` |
| Files (util) | camelCase.ts | `cubicBezier.ts` |
| Files (store) | camelCase.ts | `useWorldStore.ts` |
| Files (shader) | camelCase.wgsl | `particles.wgsl` |
| Files (TSL) | camelCase.tsl.ts | `cloth.tsl.ts` |
| Files (data) | camelCase.ts | `zones.ts` |
| React components | PascalCase | `WorldCanvas` |
| Hooks | use + PascalCase | `useEngine` |
| Zustand stores | use + PascalCase + Store | `useWorldStore` |
| Interfaces | PascalCase | `CollectionTheme` |
| Types | PascalCase | `NavigationState` |
| Constants | SCREAMING_SNAKE | `MAX_PARTICLE_COUNT` |
| CSS vars | --void-{category}-{name} | `--void-color-accent` |
| Collection slugs | kebab-case | `arcane`, `ferro` |
| Route params | camelCase | `zoneSlug`, `pieceSlug` |

### CSS / Tailwind

- Dark-first: `bg-black` is default. No light mode.
- CSS custom properties for collection-specific theming (accent color swaps)
- All custom easings defined as CSS custom properties: `--void-ease-float`, `--void-ease-reveal`
- No inline styles except for dynamic values from 3D engine
- Use Tailwind's `@theme` directive (v4) for custom design tokens

### Animation Conventions

- All duration values are in seconds (GSAP convention)
- Standard durations: `0.3s` micro, `0.6s` standard, `1.2s` dramatic, `2.4s` cinematic
- Never use `ease-in-out`. All easings are custom cubic-bezier:
  - Float: `cubic-bezier(0.25, 0.46, 0.45, 0.94)`
  - Reveal: `cubic-bezier(0.77, 0, 0.175, 1)`
  - Bounce: `cubic-bezier(0.68, -0.55, 0.265, 1.55)`
  - Drift: `cubic-bezier(0.165, 0.84, 0.44, 1)`
- GSAP timelines for multi-step sequences
- ScrollTrigger for all scroll-driven animations
- SplitText for character-level text animations

---

## Performance Budgets

| Metric | Target |
|--------|--------|
| Frame rate | 60fps constant |
| First Contentful Paint | < 1.5s |
| Time to Interactive | < 3.5s |
| Largest Contentful Paint | < 2.5s |
| Total JS bundle (initial) | < 200KB gzipped |
| 3D assets per world | < 15MB (streamed) |
| Draw calls per frame | < 100 |
| GPU memory | < 512MB |
| Audio latency | < 50ms |

---

## State Management Strategy

```
Zustand stores (reactive, UI-facing)
    │
    ├── useEngineStore     — engine status, fps, loading progress
    ├── useWorldStore      — active world, zone, camera position
    ├── useAudioStore      — muted, volume, spatial position
    ├── useNavigationStore — current route state in spatial nav
    ├── useCartStore       — cart items, purchase intent
    ├── useSignalStore     — behavioral fingerprint data
    └── useAccessibilityStore — user preferences

Engine internal state (imperative, frame-loop)
    │
    └── Managed directly via class properties in Engine modules.
        Engine writes to Zustand stores when React needs updates.
        React reads from stores. React never mutates engine state directly.
        Communication: React → Engine via method calls on engine instances.
                       Engine → React via Zustand store updates.
```

---

## Git Workflow

- Branch naming: `{type}/{short-description}` (e.g., `feat/portal-loading`, `fix/cloth-sim-teardown`)
- Types: `feat`, `fix`, `refactor`, `perf`, `docs`, `chore`, `test`
- Commit messages: conventional commits format
- PR template includes: Summary, Technical Notes, Performance Impact, Accessibility Impact
- Main branch is protected; all changes via PR
- Squash merge to main

---

## Accessibility Requirements

- `prefers-reduced-motion`: disable all 3D animation, show static images instead
- `prefers-contrast`: high-contrast text mode
- Full keyboard navigation through 3D worlds (arrow keys = movement, Enter = select, Escape = back)
- Screen reader: all 3D content has equivalent text descriptions in aria-live regions
- Sound: always opt-in, never autoplay
- Focus indicators visible on all interactive elements
- Skip-to-content link
- Minimum touch target: 44x44px on mobile

---

## Visual Identity

- **Background**: Absolute black `#000000` — everything emerges from the void
- **Accents**: One chromatic spectrum per collection, never neutral
  - `ARCANE` → cold magenta `#C026D3`
  - `FERRO` → metallic rust `#B45309`
  - `OSSATURE` → bone white `#F5F0EB`
- **Typography**: Two fonts only
  - Serif display ultra-condensed for titles that break the grid (200–400px)
  - Monospace for all functional text (prices, sizes, labels)
- **Motion**: Everything moves as if gravity is optional — custom cubic-bezier with impossible bounces, never standard easing

---

## Common Patterns

### Adding a New Collection

1. Create directory: `src/collections/{slug}/`
2. Define `index.ts` with `CollectionDefinition` (name, slug, accent color, description)
3. Define `zones.ts` with zone positions, camera paths, and product assignments
4. Define `pieces.ts` with product data (3D model paths, textures, pricing, sizes)
5. Define `soundscape.ts` with audio configuration (base frequency, instrument set, zone-specific sounds)
6. Define `theme.ts` with collection color accent and any typography overrides
7. Register in `src/collections/registry.ts`
8. Create `src/engine/world/collections/{Name}World.ts` extending `World`
9. Add 3D assets to `public/models/environments/{slug}/` and `public/models/garments/{slug}/`
10. World Manager auto-discovers new collections from the registry

### Adding a New Product

Products are data-driven. Add a new entry to the collection's `pieces.ts`:

```ts
{
  slug: 'veste-tempete',
  name: 'Veste Tempete',
  category: 'outerwear',
  zone: 'zone-nord',
  model: '/models/garments/arcane/veste-tempete.glb',
  textures: {
    normal: '/textures/arcane/veste-tempete-normal.ktx2',
    roughness: '/textures/arcane/veste-tempete-roughness.ktx2',
    ao: '/textures/arcane/veste-tempete-ao.ktx2',
  },
  colorways: [
    { name: 'Obsidienne', hex: '#1a1a2e', materialParams: { ... } },
    { name: 'Cendre', hex: '#8b8b8b', materialParams: { ... } },
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  price: { amount: 420, currency: 'EUR' },
  story: { ... },
}
```

The routing (`/monde/[zoneSlug]/[pieceSlug]`) resolves automatically.

### Creating a Shader

For TSL (preferred):
```ts
// src/engine/shaders/tsl/myEffect.tsl.ts
import { tslFn, uniform, vec3, float } from 'three/tsl'

export const myEffectMaterial = tslFn(() => {
  // TSL node graph here
})
```

For compute shaders:
```wgsl
// src/engine/shaders/compute/myCompute.wgsl
// Purpose: [description]
// Inputs: [bind group layout]
// Outputs: [what it writes]

@group(0) @binding(0) var<storage, read> input: array<vec4f>;
@group(0) @binding(1) var<storage, read_write> output: array<vec4f>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  // ...
}
```
