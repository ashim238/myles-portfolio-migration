import { routeLight } from "@/lib/fresh-greens/palette";

const samples = {
  daylight: { label: "Solid line", path: "M3 4H49" },
  dusk: { label: "Dashed line", path: "M3.5 4h45" },
  night: { label: "Dotted line", path: "M2 4h48.1" },
};

export function RouteLightSample({ phase }: { phase: keyof typeof routeLight }) {
  const { path, label } = samples[phase];
  return (
    <svg viewBox="0 0 52 8" role="img" aria-label={label}>
      <path d={path} strokeWidth="4" {...routeLight[phase]} />
    </svg>
  );
}
