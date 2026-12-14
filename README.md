<div align="center">

# Tiny Loader

**113 procedural, silky loading animations for AI products.**
React · Canvas · SVG · 2D & pseudo-3D · zero runtime dependencies

[**Live gallery →**](https://guowc.github.io/tiny-loader/) · [中文说明](#中文说明)

![gallery](docs/gallery.png)

</div>

## Why

AI products spend a lot of time *thinking*. A generic spinner says "wait"; a good loader says "something intelligent is happening". Tiny Loader is a library of 113 hand-tuned, code-generated loaders — neural networks, token streams, voice orbs, tesseracts, flow fields — each a single file, seamlessly looping, and themeable with two colors.

- **113 loaders in 11 categories** — AI thinking, voice waves, pseudo-3D solids, generative art and more
- **Canvas & SVG** — pick per loader; canvas for particles and depth, SVG for crisp vector motion
- **Pseudo-3D without WebGL** — perspective projection, depth sorting, back-face dimming
- **Two-color theming** — `color` (defaults to `currentColor`) + `accent`
- **Silky by default** — eased, seamless loops; DPR-aware canvas; pauses offscreen and in hidden tabs; respects `prefers-reduced-motion`
- **Accessible** — `role="progressbar"`, `aria-busy`, custom `label`
- **Tree-shakable** — import only what you use

## Install

```bash
npm i tiny-loader
```

## Usage

```tsx
import { NeuralPulse, BreathingOrb, Tesseract } from 'tiny-loader';

<NeuralPulse />                                   // 96px, currentColor + violet accent
<BreathingOrb size=160 accent="#22d3ee" />
<Tesseract size=48 color="#fff" speed=1.5 label="Generating answer" />
```

### Props (all loaders)

| Prop | Type | Default | |
|---|---|---|---|
| `size` | `number` | `96` | Width & height in px |
| `color` | `string` | `currentColor` | Primary color |
| `accent` | `string` | `#8b5cf6` | Highlight color |
| `speed` | `number` | `1` | Speed multiplier |
| `label` | `string` | `'Loading'` | Accessible label |
| `className` / `style` | | | Passed to the root element |

### Browse programmatically

```ts
import { loaders, CATEGORIES } from 'tiny-loader';
loaders.filter((l) => l.category === 'pseudo-3d').map((l) => l.component);
```

### Build your own

```tsx
import { createCanvasLoader, alpha, TAU } from 'tiny-loader';

export const MyPulse = createCanvasLoader({
  draw: ({ ctx, t, w, h, color, accent }) => {
    const r = w * 0.3 * (0.8 + 0.2 * Math.sin(t * 3));
    ctx.fillStyle = alpha(accent, 0.8);
    ctx.beginPath(); ctx.arc(w / 2, h / 2, r, 0, TAU); ctx.fill();
  },
});
```

## Catalog

![all loaders](docs/all-loaders.png)

### AI Thinking · AI 思考 (10)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `AttentionMatrix` | svg | 2d | A causal attention heatmap whose focus sweeps row by row across the keys. |
| `BreathingOrb` | canvas | 2d | A voice-assistant orb of layered gradient blobs breathing with a soft noisy edge. |
| `DiffusionDenoise` | canvas | 2d | Random grain denoises step by step into a clean glowing ring, then diffuses back. |
| `EmbeddingConstellation` | svg | 2d | Drifting embedding points link up into a constellation that grows from a seed node. |
| `NeuralPulse` | canvas | pseudo-3d | Neurons on a rotating sphere with signals hopping along synapses. |
| `ReasoningChain` | svg | 2d | Thought bubbles pop up in a chain and swell into a bubble of hopping dots. |
| `SparkStar` | svg | 2d | A four-point spark turns a quarter at a time, breathing and shedding twinkles. |
| `ThoughtTree` | svg | 2d | A chain-of-thought dot hops down a branching tree, lighting a new path each pass. |
| `TokenStream` | canvas | pseudo-3d | Token pills spiral down a tilted 3D vortex into a glowing core. |
| `TransformerLayers` | canvas | pseudo-3d | A rotating 3D stack of model layers lit bottom-up by a climbing signal. |

### Orbits & Particles · 轨道粒子 (10)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `AtomOrbit` | canvas | pseudo-3d | Electrons trace three tilted shells and pass behind a glowing nucleus. |
| `BinaryStars` | svg | 2d | Two unequal stars waltz around a shared barycenter, leaving fading arcs. |
| `ClockworkRings` | svg | 2d | Satellites on concentric rings tick forward in staggered, counter-rotating steps. |
| `CometChase` | canvas | 2d | Three comets chase around a ring, bunching and spreading with speed-stretched tails. |
| `FireflySwarm` | canvas | 2d | A loose flock of fireflies drifts together, each blinking on its own rhythm. |
| `GalaxyStream` | canvas | pseudo-3d | Stars stream outward along the spiral arms of a tilted, turning galaxy. |
| `KeplerOrbits` | svg | 2d | Planets on eccentric orbits slingshot past the sun and drift at aphelion. |
| `SpirographTrail` | canvas | 2d | A pen draws a five-petal spirograph while its tail chases and erases it. |
| `SwarmRing` | svg | 2d | A ring of dots dissolves into a living swarm, then snaps back into formation. |
| `VortexFunnel` | canvas | pseudo-3d | Particles spiral down a tilted whirlpool into a glowing core. |

### Waves & Voice · 波形语音 (10)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `AudioRing` | canvas | 2d | A circular voice orb whose rim ripples with layered amplitude. |
| `DotWave` | svg | 2d | A row of dots rides a sine swell, crests growing and warming to the accent. |
| `EcgPulse` | canvas | 2d | A monitor sweep writes a heartbeat trace that fades behind it. |
| `LissajousScope` | svg | 2d | An oscilloscope Lissajous figure rolls through phase as a bright beam sweeps it. |
| `RadialSpectrum` | canvas | 2d | A mirrored spectrum of bars radiates around a slowly turning circle. |
| `SiriWaves` | canvas | 2d | Layered additive sine lobes swell and breathe like an assistant listening. |
| `VoiceEqualizer` | svg | 2d | Voice-assistant bars spring toward syllable-like levels with soft overshoot. |
| `VoiceRipples` | svg | 2d | Soft rings ripple out from a mic dot that kicks with every emission. |
| `WavePacket` | svg | 2d | A quiet line carries a travelling wave packet edge to edge, trailed by an echo. |
| `WaveTerrain` | canvas | pseudo-3d | A perspective field of lines rolls with interfering sine waves. |

### Geometric Morph · 几何变形 (10)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `HexBloom` | canvas | 2d | A slowly turning honeycomb that blooms ring by ring from its glowing core. |
| `OrigamiFold` | canvas | pseudo-3d | Four panels fold into a diamond one after another in perspective, then fold away. |
| `PenroseTriangles` | svg | 2d | Nested triangles rotate in a staggered wave that twists into a spiral and settles. |
| `PolygonMorph` | svg | 2d | A shape gains a side every beat, triangle through hexagon to circle, with trailing echoes. |
| `ReuleauxRoll` | canvas | 2d | A constant-width Reuleaux triangle spins inside a square, touching every side while an inner point traces a glowing path. |
| `SplitCircle` | svg | 2d | A disc splits into halves, then quarters, turns a quarter as a cluster and seals back together. |
| `SquareTunnel` | canvas | pseudo-3d | Square frames stream toward you through a twisting perspective tunnel. |
| `SquircleBreath` | svg | 2d | Concentric superellipses breathe between circle and squircle, turning a quarter in a staggered wave. |
| `StarMorph` | svg | 2d | A pentagon pinches into a star and relaxes, with a counter-phased inner star turning the other way. |
| `TangramAssemble` | canvas | 2d | Seven tangram pieces drift apart, tumble, and lock back into a perfect square. |

### Pseudo 3D · 伪 3D (12)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `CoinFlip` | svg | pseudo-3d | A thick coin flipping on its axis with a sweeping specular glint. |
| `CubeStaircase` | canvas | pseudo-3d | Shaded cubes climbing an endless spiral staircase around a glowing axis. |
| `DotGlobe` | canvas | pseudo-3d | A dotted globe turning on a tilted axis with a shimmer sweeping across latitudes. |
| `DoubleHelix` | svg | pseudo-3d | A DNA double helix spinning on its axis with depth-sorted base pairs. |
| `GeodesicBloom` | svg | pseudo-3d | An icosahedron that inflates into a geodesic sphere and back, slowly turning. |
| `HorizonGrid` | canvas | pseudo-3d | A perspective grid floor glides toward you under a softly pulsing horizon. |
| `MobiusLoop` | canvas | pseudo-3d | A shaded Möbius ribbon turns in space as a light pulse glides along its single side. |
| `ParticleNova` | canvas | pseudo-3d | A rotating particle sphere gathers, bursts outward and re-assembles. |
| `Tesseract` | svg | pseudo-3d | A hypercube turning inside out through the fourth dimension. |
| `TorusKnotTrace` | canvas | pseudo-3d | A slowly tilting torus knot traced by a glowing comet. |
| `TumblingCube` | svg | pseudo-3d | A glowing wireframe cube tumbling in eased quarter turns over a soft shadow. |
| `WarpTunnel` | canvas | pseudo-3d | Segmented rings fly toward you through a softly bending tunnel. |

### Text & Typing · 文字打字 (10)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `ChatBubble` | svg | 2d | Typing dots open into a chat bubble that grows as words stream in. |
| `CodeWriter` | canvas | 2d | Syntax-coloured code blocks are typed line by line while the editor scrolls smoothly. |
| `DecodeGlyphs` | canvas | 2d | Scrambled glyphs flicker and decode into "AI", hold, then dissolve back. |
| `GhostTokens` | canvas | 2d | Ghost completion tokens are accepted one by one past a blinking block cursor. |
| `GlyphRain` | canvas | 2d | Sparse columns of math glyphs drift down a round porthole with accent-lit heads. |
| `LiquidEllipsis` | svg | 2d | Three gooey droplets rise from a liquid bar, stretch, and splash back in. |
| `ShimmerText` | svg | 2d | A soft highlight sweeps through the word "Thinking" with a trailing dot pulse. |
| `SkeletonShimmer` | svg | 2d | A message skeleton with a diagonal light sheen gliding across it. |
| `StreamingLines` | svg | 2d | A caret streams skeleton text line by line in bursts, then blinks and fades. |
| `WaveLetters` | svg | 2d | Tracked capitals ride a soft wave, lifting and catching the accent as it passes. |

### Grid & Matrix · 网格矩阵 (10)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `CheckerMorph` | svg | 2d | A turning checkerboard whose two colors trade places, squares melting into dots and back. |
| `GridDiagonalWave` | svg | 2d | A 3×3 grid of dots that swell into rounded squares as a diagonal wave sweeps through. |
| `GridRipple` | canvas | 2d | Rings ripple out from the center of a 5×5 dot field, lifting and brightening each dot they pass. |
| `GridSnake` | svg | 2d | A glowing pixel snake glides along a closed path that visits every cell of a 6×6 grid. |
| `HalftoneOrb` | svg | pseudo-3d | A halftone dot lattice shades a sphere as its light source circles around it. |
| `IsoTileCascade` | canvas | pseudo-3d | Isometric blocks on a 4×4 grid rise and settle in a diagonal cascade, lit from above. |
| `LifeGlider` | canvas | 2d | Conway's Life on a torus: three gliders cross the grid with soft cell fades and loop perfectly. |
| `ScanMatrix` | canvas | 2d | A soft beam sweeps a dot matrix, waking data dots that linger in a fading afterglow. |
| `SlidingPuzzle` | svg | 2d | A 3×3 sliding puzzle shuffles itself tile by tile, then slides back into order. |
| `SplitFlap` | canvas | pseudo-3d | A 3×3 split-flap board whose tiles flip in a diagonal wave with perspective flaps. |

### Lines & Paths · 线条路径 (10)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `InfinitySnake` | canvas | 2d | A tapered gradient snake glides endlessly along an infinity path. |
| `PendulumWave` | canvas | 2d | A fan of tuned pendulums drifts through snakes, waves and back into sync. |
| `RadialBurst` | canvas | 2d | Radial spokes shoot outward and retract in a rotating staggered wave. |
| `RibbonTwist` | canvas | pseudo-3d | A satin ribbon twists through 3D space, its two faces catching light in turn. |
| `ScribbleCircle` | svg | 2d | A hand-drawn pen circle scribbles itself in and erases, new every loop. |
| `SpiralDraw` | canvas | 2d | A spiral stroke unspools outward from the core, then winds back in. |
| `SquareChase` | svg | 2d | Nested squares whose stroke segments chase around, snapping corner to corner. |
| `StringArt` | svg | 2d | Modular string-art chords sweep through cardioid, nephroid and beyond. |
| `TrefoilDraw` | svg | 2d | A trefoil knot draws itself like a signature, then undraws. |
| `ZigzagMarch` | svg | 2d | A zig-zag line marches sideways as a surge of amplitude rolls through. |

### Fluid & Organic · 流体有机 (10)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `GooeyChain` | svg | 2d | A gooey bead peels off the chain, arcs over and melts into the far end. |
| `InkDrop` | canvas | 2d | An ink drop falls, kisses the surface and blooms into diffusing rings. |
| `Jellyfish` | svg | 2d | A jellyfish pulses its bell and drifts, tentacles trailing in a delayed wave. |
| `LavaLamp` | svg | 2d | Lava-lamp wax bubbles rise, stretch and melt back into the pools. |
| `LiquidFill` | canvas | 2d | A glass orb fills and drains with sloshing layered waves and rising bubbles. |
| `Metaballs` | canvas | 2d | Liquid metaballs orbit, melt into one droplet and split apart again. |
| `Mitosis` | svg | 2d | A cell pinches into two daughters, rejoins and divides again on a new axis. |
| `NoiseBlob` | svg | 2d | A layered organic blob breathes and morphs like a living cell. |
| `PetalBloom` | canvas | pseudo-3d | A 3D flower opens petal by petal, then folds back into a bud. |
| `SmokeWisps` | canvas | 2d | Soft smoke wisps curl upward from a glowing ember on a noise breeze. |

### Rings & Spinners · 环形旋转 (11)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `ConicComet` | canvas | 2d | A conic-gradient comet sweeps the ring, trailing light from a glowing head. |
| `DottedGapRing` | svg | 2d | A soft gap hops around a ring of dots, its neighbours swelling as it passes. |
| `DualArcs` | svg | 2d | Two rings of arcs counter-rotating while their lengths breathe out of phase. |
| `ElasticBar` | svg | 2d | An indeterminate progress bar whose head and tail ease apart and snap together. |
| `FillUnwind` | svg | 2d | A ring fills from the top, pulses on completion, then unwinds from its start. |
| `GradientArc` | svg | 2d | A gradient arc that stretches, contracts and spins. |
| `GyroRings` | canvas | pseudo-3d | Three nested rings tumble on separate axes like a gyroscope around a glowing core. |
| `HelixRing` | canvas | pseudo-3d | Two strands braid around a tilted ring like a double helix, heads glowing. |
| `OrbitTrailRing` | canvas | 2d | A glowing dot surges around a ring, leaving a tapered fading trail. |
| `PieSweep` | svg | 2d | A clock hand sweeps as pie slices pop in behind it, then pop out on the next turn. |
| `SegmentComet` | svg | 2d | Twelve ticks lit by a smoothly travelling comet with a soft fading tail. |

### Generative · 生成艺术 (10)

| Component | Renderer | Dim | Description |
|---|---|---|---|
| `FernGrowth` | svg | 2d | An L-system fern unfurls from its root outward, sways, then dissolves and regrows. |
| `FractalTree` | canvas | 2d | A recursive tree grows branch by branch, sways, then retracts and regrows. |
| `LorenzAttractor` | canvas | pseudo-3d | The Lorenz strange attractor rotating in 3D as comets race along its wings. |
| `NoiseFlowField` | canvas | 2d | Particles glide through a curl-noise field, each trailing a silky tapered wisp. |
| `PhyllotaxisBloom` | svg | 2d | A golden-angle sunflower spiral blooming in waves that ripple outward. |
| `RhodoneaTrace` | svg | 2d | A ten-petal rose curve traced by a glowing pen whose ink fades behind it. |
| `SierpinskiZoom` | svg | 2d | A seamless infinite zoom into a Sierpinski triangle, diving to a new corner each cycle. |
| `TopoContours` | canvas | 2d | Topographic contour lines of a shifting noise terrain, rising like a slow tide. |
| `TruchetWeave` | svg | 2d | Truchet tiles flip in a ripple from the centre, re-weaving a maze of curves. |
| `VoronoiPulse` | canvas | 2d | Drifting Voronoi cells breathe as a pulse of light ripples outward through them. |


## Development

```bash
npm i
npm run dev          # gallery at localhost:5173
npm run build:lib    # library → lib/
node scripts/sheet.mjs pseudo-3d   # PNG contact sheet of a category for visual QA
```

Contributions welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). New loader ideas → open an issue with the **Loader idea** template.

## 中文说明

Tiny Loader 是一套为 AI 产品打造的程序化 loading 动效库：113 个动效、11 个分类，React + Canvas/SVG 渲染，涵盖 2D 与伪 3D（无需 WebGL）。每个动效一个文件、无缝循环、双色主题（`color` + `accent`），离屏/后台自动暂停，支持 `prefers-reduced-motion`。

```bash
npm i tiny-loader
```

```tsx
import { NeuralPulse } from 'tiny-loader';
<NeuralPulse size={120} accent="#8b5cf6" />
```

在线画廊：https://guowc.github.io/tiny-loader/ ，欢迎提 issue 和 PR。

## License

MIT © guowc
