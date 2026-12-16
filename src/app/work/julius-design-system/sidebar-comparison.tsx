"use client";

import { useId, useState } from "react";
import styles from "./sidebar-comparison.module.css";

// The Nov 3 alignment test measured the title and copyright at 8px, and
// the collapse glyph at 15px from the right. These reconstructions isolate
// those offsets. The link below opens the released interactive component.
const versions = ["Before", "November release"];
const rows = [
  { title: "Career explorer", path: "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM16 8l-2.5 5.5L8 16l2.5-5.5Z" },
  { title: "Local employers", path: "M4 6h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2ZM8 6V3h8v3M2 12q10 5 20 0M12 11v2" },
  { title: "Hiring trends", path: "M3 3v18h18M8 16v-3m5 3V5m5 11V9" },
  { title: "Training programs", path: "M2 10l10-5 10 5-10 5ZM6 12v5q6 4 12 0v-5m4-2v6" },
];

function Sidebar({ revised }: { revised: boolean }) {
  const offset = revised ? 22 : 8;
  return (
    <div className={styles.version} data-revised={revised} role="img"
      aria-label={versions[Number(revised)] + ". Title and copyright " + offset +
        " pixels from the left. Collapse icon " + (revised ? 22 : 15) + " pixels from the right."}>
      <div className={styles.label}>
        <strong>{versions[Number(revised)]}</strong>
        <span>Title inset {offset} px</span>
      </div>
      <div className={styles.sidebar}>
        <div className={styles.heading}>
          <span>Workforce explorer</span>
          <svg width={revised ? 16 : 18} viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M9 3v18m7-12-3 3 3 3" />
          </svg>
        </div>
        <div className={styles.rows}>
          {rows.map(row => (
            <div className={styles.row} key={row.title}>
              <svg width="16" viewBox="0 0 24 24"><path d={row.path} /></svg>
              <span>{row.title}</span>
            </div>
          ))}
        </div>
        <div className={styles.profile}>
          <span>SA</span>
          <div>Sample account<small>Reviewer</small></div>
          <svg width="16" viewBox="0 0 24 24"><path d="M3 12h.1m8.9 0h.1m8.9 0h.1" strokeWidth="4" /></svg>
        </div>
        <div className={styles.copyright}>© 2026 Sample workspace</div>
        <div className={styles.guides} aria-hidden="true"><i /><i /><i /></div>
      </div>
    </div>
  );
}

export function SidebarComparison() {
  const id = useId();
  const [guides, setGuides] = useState(true);
  const [compact, setCompact] = useState(false);
  const [selected, setSelected] = useState(1);
  return (
    <figure className={`julius-exhibit ${styles.comparison}`} aria-labelledby={id}>
      <div className={`julius-exhibit-heading ${styles.toolbar}`}>
        <h3 id={id}>Sidebar alignment</h3>
        <div className={styles.controls}>
          <label><input type="checkbox" checked={guides} onChange={e => setGuides(e.target.checked)} />Show guides</label>
          <label><input type="checkbox" checked={compact} onChange={e => setCompact(e.target.checked)} />Compact rows</label>
        </div>
      </div>
      <div className={`julius-options ${styles.picker}`} role="group" aria-label="Compare sidebar versions">
        {versions.map((label, i) => <button type="button" key={label} className="reader-control"
          aria-pressed={selected === i} aria-controls={id + "-comparison"} onClick={() => setSelected(i)}>{label}</button>)}
      </div>
      <div id={id + "-comparison"} className={styles.stage} data-guides={guides}
          data-compact={compact} data-selected={selected}>
        <Sidebar revised={false} />
        <Sidebar revised />
      </div>
      <figcaption className="julius-caption">
        <span>The guides mark where the icons and labels start and where the controls end.</span>
        <a className="julius-source-link" href="/projects/julius-design-system/sidebar-preview/index.html"
            target="_blank" rel="noopener noreferrer">Try the working sidebar <span aria-hidden="true">↗</span></a>
      </figcaption>
    </figure>
  );
}
