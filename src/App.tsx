import { useEffect, useMemo, useState } from 'react';
import { loaders, CATEGORIES } from './loaders';
import * as All from './loaders';
import type { CategoryId, LoaderMeta } from './lib';
import './gallery.css';

const PRESETS = [
  { name: 'Violet', color: '#e5e7eb', accent: '#8b5cf6' },
  { name: 'Aurora', color: '#d1fae5', accent: '#22d3ee' },
  { name: 'Ember', color: '#fde68a', accent: '#f97316' },
  { name: 'Rose', color: '#fce7f3', accent: '#ec4899' },
  { name: 'Mono', color: '#f4f4f5', accent: '#a1a1aa' },
];

const exportName = (l: LoaderMeta) =>
  Object.entries(All).find(([k, v]) => v === l.component && /^[A-Z]/.test(k))?.[0] ?? l.name.replace(/\s+/g, '');

export default function App() {
  const [cat, setCat] = useState<CategoryId | 'all'>('all');
  const [q, setQ] = useState('');
  const [renderer, setRenderer] = useState<'all' | 'canvas' | 'svg'>('all');
  const [dim, setDim] = useState<'all' | '2d' | 'pseudo-3d'>('all');
  const [preset, setPreset] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [light, setLight] = useState(false);
  const [open, setOpen] = useState<LoaderMeta | null>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return loaders.filter(
      (l) =>
        (cat === 'all' || l.category === cat) &&
        (renderer === 'all' || l.renderer === renderer) &&
        (dim === 'all' || l.dimension === dim) &&
        (!s || [l.id, l.name, l.description, ...l.tags].join(' ').toLowerCase().includes(s)),
    );
  }, [cat, q, renderer, dim]);

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    loaders.forEach((l) => (m[l.category] = (m[l.category] ?? 0) + 1));
    return m;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const p = PRESETS[preset];
  const color = light ? '#18181b' : p.color;
  const groups = CATEGORIES.filter((c) => cat === 'all' || c.id === cat)
    .map((c) => ({ c, items: list.filter((l) => l.category === c.id) }))
    .filter((g) => g.items.length);

  return (
    <div className={`app ${light ? 'light' : ''}`}>
      <aside className="side">
        <div className="brand">
          <span className="logo" />
          <div>
            <b>Tiny Loader</b>
            <small>{loaders.length} procedural loaders</small>
          </div>
        </div>
        <nav>
          <button className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>
            All <em>{loaders.length}</em>
          </button>
          {CATEGORIES.map((c) => (
            <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>
              {c.name} <span className="zh">{c.zh}</span> <em>{counts[c.id] ?? 0}</em>
            </button>
          ))}
        </nav>
        <a className="gh" href="https://github.com/guowc/tiny-loader" target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </aside>

      <main>
        <header className="bar">
          <input placeholder="Search loaders, tags…" value={q} onChange={(e) => setQ(e.target.value)} />
          <Seg value={renderer} set={setRenderer} opts={['all', 'canvas', 'svg']} />
          <Seg value={dim} set={setDim} opts={['all', '2d', 'pseudo-3d']} />
          <div className="swatches">
            {PRESETS.map((s, i) => (
              <button key={s.name} title={s.name} className={i === preset ? 'on' : ''} style={{ background: s.accent }} onClick={() => setPreset(i)} />
            ))}
          </div>
          <label className="speed">
            Speed <input type="range" min={0.25} max={2.5} step={0.05} value={speed} onChange={(e) => setSpeed(+e.target.value)} />
          </label>
          <button className="mode" onClick={() => setLight(!light)}>{light ? '☾' : '☀'}</button>
        </header>

        {groups.map(({ c, items }) => (
          <section key={c.id}>
            <h2>
              {c.name} <span>{c.zh}</span>
            </h2>
            <p className="blurb">{c.blurb}</p>
            <div className="grid">
              {items.map((l) => (
                <button key={l.id} className="card" onClick={() => setOpen(l)}>
                  <div className="stage">
                    <l.component size={88} color={color} accent={p.accent} speed={speed} />
                  </div>
                  <div className="meta">
                    <b>{l.name}</b>
                    <span>
                      {l.renderer} · {l.dimension}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
        {!groups.length && <p className="empty">No loaders match.</p>}
      </main>

      {open && <Detail l={open} color={color} accent={p.accent} speed={speed} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Seg<T extends string>({ value, set, opts }: { value: T; set: (v: T) => void; opts: T[] }) {
  return (
    <div className="seg">
      {opts.map((o) => (
        <button key={o} className={o === value ? 'on' : ''} onClick={() => set(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

function Detail({ l, color, accent, speed, onClose }: { l: LoaderMeta; color: string; accent: string; speed: number; onClose: () => void }) {
  const [size, setSize] = useState(200);
  const [copied, setCopied] = useState(false);
  const code = `import { ${exportName(l)} } from 'tiny-loader';\n\n<${exportName(l)} size={${size}} accent="${accent}" speed={${speed}} />`;
  return (
    <div className="overlay" onClick={onClose}>
      <div className="detail" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose}>×</button>
        <div className="big">
          <l.component size={size} color={color} accent={accent} speed={speed} />
        </div>
        <div className="info">
          <h3>{l.name}</h3>
          <p>{l.description}</p>
          <div className="tags">
            <span>{l.renderer}</span>
            <span>{l.dimension}</span>
            {l.tags.map((t) => (
              <span key={t}>#{t}</span>
            ))}
          </div>
          <label className="speed">
            Size {size}px <input type="range" min={24} max={280} value={size} onChange={(e) => setSize(+e.target.value)} />
          </label>
          <div className="row">
            {[24, 48, 96].map((s) => (
              <div key={s} className="mini">
                <l.component size={s} color={color} accent={accent} speed={speed} />
              </div>
            ))}
          </div>
          <pre>{code}</pre>
          <button
            className="copy"
            onClick={() => {
              navigator.clipboard?.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }}
          >
            {copied ? 'Copied ✓' : 'Copy snippet'}
          </button>
        </div>
      </div>
    </div>
  );
}
