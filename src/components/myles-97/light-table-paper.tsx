import type { CSSProperties } from "react";
import crops from "../../../public/desk-scene/light-table/paper-motion.json";
import styles from "./light-table-paper.module.css";

const cropVariables = Object.fromEntries(
  Object.entries(crops).flatMap(([camera, box]) =>
    Object.entries(box).map(([side, fraction]) => [`--paper-${camera}-${side}`, `${fraction * 100}%`]),
  ),
) as CSSProperties;

export function LightTablePaper() {
  return <span aria-hidden="true" className={styles.corner} style={cropVariables} />;
}
