import type { CategoryId } from '../lib';

export const CATEGORIES: { id: CategoryId; name: string; zh: string; blurb: string }[] = [
  { id: 'signature', name: 'Signature', zh: '招牌精选', blurb: 'Bold, memorable loaders with one striking idea each.' },
  { id: 'ai-thinking', name: 'AI Thinking', zh: 'AI 思考', blurb: 'Neural, token and reasoning metaphors for model inference.' },
  { id: 'orbit-particles', name: 'Orbits & Particles', zh: '轨道粒子', blurb: 'Bodies, swarms and comets in motion.' },
  { id: 'waves-voice', name: 'Waves & Voice', zh: '波形语音', blurb: 'Audio, voice-assistant and signal waveforms.' },
  { id: 'geometric-morph', name: 'Geometric Morph', zh: '几何变形', blurb: 'Shapes that fold, morph and tessellate.' },
  { id: 'pseudo-3d', name: 'Pseudo 3D', zh: '伪 3D', blurb: 'Projected solids, tunnels and surfaces — no WebGL.' },
  { id: 'text-typing', name: 'Text & Typing', zh: '文字打字', blurb: 'Streaming tokens, shimmer and glyph effects.' },
  { id: 'grid-matrix', name: 'Grid & Matrix', zh: '网格矩阵', blurb: 'Dot fields, tiles and cellular rhythms.' },
  { id: 'lines-paths', name: 'Lines & Paths', zh: '线条路径', blurb: 'Stroke drawing, curves and traced paths.' },
  { id: 'fluid-organic', name: 'Fluid & Organic', zh: '流体有机', blurb: 'Blobs, metaballs, smoke and living forms.' },
  { id: 'rings-progress', name: 'Rings & Spinners', zh: '环形旋转', blurb: 'Refined takes on the classic spinner.' },
  { id: 'generative', name: 'Generative', zh: '生成艺术', blurb: 'Fractals, flow fields and algorithmic art.' },
];
