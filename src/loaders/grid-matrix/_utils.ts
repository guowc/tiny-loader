/** Smooth pulse: rises and falls within the first `width` of a 0..1 cycle, rests at 0 otherwise (loops seamlessly). */
export const bump = (q: number, width: number) => (q < width ? Math.sin((Math.PI * q) / width) ** 2 : 0);
