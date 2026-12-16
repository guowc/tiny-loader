# Authoring a loader

Project root: `/workspace/projects/2fb6bafe-b379-4554-8452-a5f3968fd8da/ai-loaders` (React 19 + TS + Vite).
Read `src/lib/*.ts(x)` first, then the two reference loaders:
- Canvas: `src/loaders/ai-thinking/BreathingOrb.tsx`
- SVG: `src/loaders/rings-progress/GradientArc.tsx`

## Quality bar (this is the whole point)
Loaders for **AI products**: refined, premium, silky. Think Linear / Vercel / Apple / OpenAI / Raycast motion.
- Seamless loops, no visible jump or reset. Use easing (lib/math easings), phase offsets, staggering, overlapping motion.
- Restrained palette: only `color` (primary) and `accent`, with alpha. Soft glows via radial gradients, not heavy shadowBlur everywhere.
- Must read well at size 24–160 and on a dark background (the gallery is dark; primary defaults to currentColor ≈ light gray). Scale every length from `w` (canvas) or the 100×100 viewBox (SVG). Never hard-code pixels.
- Every loader in a category must be visually DISTINCT — different idea, not a re-color or parameter tweak.
- Performance: ≤ ~400 draw calls/frame on canvas; no allocation-heavy per-frame work where avoidable; SVG mutates attributes in `onFrame`, never React state per frame.
- Deterministic: use `rand` from `init` (seeded), not Math.random in draw.

## File contract
One loader per file: `src/loaders/<category>/<PascalName>.tsx` exporting
1. the component `export const PascalName = createCanvasLoader(...)` or `export function PascalName(props: LoaderProps)` (SVG via `<SvgLoader>`), and
2. `export const pascalNameMeta: LoaderMeta = { id, name, category, renderer, dimension, description, tags, component }`.
   - `id` kebab-case, globally unique (prefix ideas are fine, but no collisions with other categories).
   - `dimension: 'pseudo-3d'` only when you actually project 3D points/use depth.
   - `description` one short English sentence.

Then the category's `index.ts`: `export * from './X'` for each file and the array, keeping its exported const name unchanged, e.g.
```ts
import type { LoaderMeta } from '../../lib';
import { fooMeta } from './Foo';
export * from './Foo';
export const orbitParticles: LoaderMeta[] = [fooMeta, ...];
```
Do NOT edit anything outside your own category folders (lib, other categories, root index, App, package.json). If you need a helper, put it in `src/loaders/<category>/_utils.ts`. Import lib via `'../../lib'`.

Canvas specifics: `createCanvasLoader<State>({ init?, draw, persist? })`. `draw({ctx,t,dt,w,h,color,accent}, state)` — canvas cleared each frame (unless persist), ctx in CSS px, t in seconds (speed applied). Colors: use `alpha(color, a)` / `mix(a,b,t)` from lib.
SVG specifics: `<SvgLoader {...props} onFrame={(t, dt, svg) => ...}>{({color, accent}) => <>...</>}</SvgLoader>`; use `useUid()` for gradient/filter ids; query nodes by `data-*` attributes. CSS/SMIL animation is also fine for SVG when it loops perfectly, but prefer onFrame for speed-prop support.

## Verify (required)
1. Typecheck only your files: `npx tsc --noEmit -p tsconfig.app.json 2>&1 | grep 'src/loaders/<category>'` → must print nothing. (Other agents edit other folders concurrently; ignore their errors.)
2. Visual: `node scripts/sheet.mjs <category>[,<category2>]` → prints PNG paths and console errors. Open each PNG with read_file and LOOK. Fix anything blank, clipped, off-center, muddy, too small/large, or ugly. Errors must be empty. Also try `--size=32` once to confirm small sizes read.
Iterate until every loader is something you'd proudly ship. Do not run `npm install`, `vite build` on the root, or git.
