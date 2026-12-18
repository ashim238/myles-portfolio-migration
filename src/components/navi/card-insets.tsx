import { useEffect, useRef } from "react";
import styles from "./card-insets.module.css";

// Text blocks on the four tilted cards in the 1280 × 861 poster. Register
// each block to its own corners so the photos and card edges stay fixed.
const cards = [
  [[251, 543], [425, 529], [434, 637], [258, 651]],
  [[445, 528], [620, 513], [631, 621], [454, 635]],
  [[640, 512], [815, 497], [829, 605], [652, 620]],
  [[834, 496], [1006, 482], [1023, 590], [848, 604]],
] as const;

const position = (x: number, y: number) => `${100 * x / 1280}% ${100 * y / 861}%`;

export function NaviCardInsets() {
  const layer = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mount = layer.current;
    const poster = mount?.closest("figure")?.querySelector<HTMLImageElement>(".case-lead-img");
    if (!mount || !poster) return;
    // Reuse the loaded picture candidate, including in reduced-motion mode.
    const fit = () => {
      if (!poster.naturalWidth || !poster.currentSrc) return;
      mount.style.setProperty("--poster", `url("${poster.currentSrc}")`);
      mount.hidden = false;
    };
    fit();
    poster.addEventListener("load", fit);
    return () => poster.removeEventListener("load", fit);
  }, []);

  return (
    <span ref={layer} hidden aria-hidden="true">
      {cards.map(points => {
        const [[x, y], , [right, bottom]] = points;
        const corners = points.map(([px, py]) => position(px, py)).join(", ");
        return <span className={styles.caption} key={x} style={{
          clipPath: `polygon(${corners})`,
          transformOrigin: position((x + right) / 2, (y + bottom) / 2),
        }} />;
      })}
    </span>
  );
}
