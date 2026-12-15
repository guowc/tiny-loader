# Tiny Loader — design bar (v2, from the owner's review on 2026-12-15)

The owner reviewed all 113 loaders. Verdict on most: **"太细碎、不够精致、不够流畅、没有特色"** — too fragmented/busy, not refined, not smooth, no character.

## Golden references (the owner liked exactly these — study them before writing anything, never edit them)
- waves-voice: `WavePacket`, `VoiceEqualizer`, `DotWave`
- pseudo-3d: `TumblingCube`, `GeodesicBloom`, `DoubleHelix`
- text-typing: `ShimmerText`, `LiquidEllipsis`, `GhostTokens`
- grid-matrix: `GridRipple`, `LifeGlider`, `ScanMatrix`, `GridSnake` (id grid-pixel-snake)
- lines-paths: `InfinitySnake`, `RibbonTwist`

## What the good ones share (do this)
1. **One idea, one hero.** A single object or one tight, ordered set (a line, a cube, a 5×5 grid, three drops). You can describe it in five words. No scattered clouds of unrelated bits.
2. **Bold, legible forms.** Strokes ≈ 2–3 units in a 100 viewBox (≈ w*0.02–0.03 on canvas), dots that are clearly dots. Reads instantly at 32px. Fills ~60–80% of the box, centred.
3. **Order and rhythm.** Grids, rows, rings, symmetric paths. A clear beat you could tap along to (a wave travelling, a cube turning a quarter, a ripple from centre).
4. **Physical, eased motion.** Everything moves continuously with easing/inertia — ballistic arcs, springy overshoot, eased quarter turns, smooth travelling envelopes. No jitter, no popping in/out, no linear robotic sweeps, no sudden resets.
5. **Two-layer finish.** A crisp primary layer + a soft accent glow layer under it (blurred copy or radial gradient). Depth shown by opacity/size, not by more elements.
6. **Restraint.** Few elements (typically 3–40). Accent used as a highlight on the moving part, not everywhere.
7. **A signature moment.** Something that makes it memorable: the drop that splashes back into the bar, the packet that rolls across the line, the cube that lifts as it turns.

## What to kill (don't do this)
- Many tiny particles / hairline strokes / faint low-contrast detail (looks like noise at small sizes).
- Busy compositions with several competing motions.
- Things that need explaining (abstract "neural" scatter, random constellations).
- Discrete stepping or flicker where motion could be continuous.
- Near-duplicates of a golden reference or of each other.

## Process
- For every loader you own: decide **keep-and-polish** or **replace with a new concept** (new file, new id, delete the old file). Default to replacing when the idea itself is busy. Keep the category's count the same.
- Each category must still feel like its category and every loader in it must be visibly distinct.
- Verify with `node scripts/sheet.mjs <cat> --size=120 --times=0,120,240,360,480,600` (frames 120 ms apart → judge smoothness by comparing consecutive frames) and once with `--size=32`. LOOK at every PNG. Errors must be empty.
- Also view the golden references side by side for calibration: `node scripts/sheet.mjs waves-voice,grid-matrix --size=120`.
- Rules from AUTHORING.md still apply (file contract, folders you may edit, typecheck command, no git/npm install).
