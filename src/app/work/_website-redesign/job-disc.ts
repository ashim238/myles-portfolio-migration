// Stagger the rings so both sizes of the job symbol read as one round cluster.
export function jobDisc(rings: number[], step: number) {
  return rings.flatMap((count, ring) => Array.from({ length: count }, (_, i) => {
    const angle = (i + ring * .37) * 2 * Math.PI / count;
    const x = Math.cos(angle) * ring * step;
    const y = Math.sin(angle) * ring * step;
    const z = Math.sqrt(1 - (ring / rings.length) ** 2);
    const light = .65 * z - .35 * (x + y) / (rings.length * step);
    return { x: +x.toFixed(2), y: +y.toFixed(2), light: +light.toFixed(2) };
  }));
}
export const jobTitleDisc = jobDisc([1, 6, 12, 18], 4.2);
