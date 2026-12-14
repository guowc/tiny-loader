import { useEffect, useRef } from 'react';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Runs `cb(t, dt)` every animation frame while `ref` is on screen.
 * t and dt are in seconds, already multiplied by `speed`.
 * Pauses when offscreen or the tab is hidden; slows to 0.25x under reduced motion.
 */
export function useLoop(
  ref: React.RefObject<Element | null>,
  cb: (t: number, dt: number) => void,
  speed = 1,
) {
  const cbRef = useRef(cb);
  cbRef.current = cb;
  const speedRef = useRef(speed);
  speedRef.current = speed;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let t = 0;
    const slow = prefersReduced() ? 0.25 : 1;
    const tick = (now: number) => {
      const dtReal = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      const dt = dtReal * speedRef.current * slow;
      t += dt;
      cbRef.current(t, dt);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          if (visible && !document.hidden) start();
          else stop();
        })
      : null;
    io?.observe(el);
    const onVis = () => (document.hidden || !visible ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    // draw one frame immediately so it is never blank
    cbRef.current(0, 0);
    start();
    return () => {
      stop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [ref]);
}
