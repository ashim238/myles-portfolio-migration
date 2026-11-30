// The Step 2 role card, laid out on design system values (Myles, October 13, 2026: option A, boxes with icons).
// The story is a drawing that scales with its column, so the card is written in pixels at the 1440 column, where the
// picture is 626px wide, and converted to drawing units. There every size, corner and gap is a design system value:
// the site's large-surface corner (xl, 10px, as Home's doors and story cards; Myles, October 14, 2026) with 6px
// inside, the roomy 32px padding and section spacing, Button size sm (32px, 14px medium), Chip's tag (4px corner, 12px regular,
// 8px inline padding), h5 (24px semibold), the eyebrow role for labels (12px semibold, uppercase, wider letter spacing,
// as small labels are across the site), 16px values with
// bold kept for the one number (D-074), lucide icons at 20px (the site's icon set), and 8 to 32px gaps.
// Below 1280px a separate row composition retains readable labels.

const PX_PER_UNIT = 626 / 400;
const u = (px: number) => +(px / PX_PER_UNIT).toFixed(2);
const W = 576;              // a roomy card within the 626px picture column
const X0 = +((400 - u(W)) / 2).toFixed(2);              // centered in the scene
const P = 32, G = 32;       // roomy padding and section gap on the same site spacing scale
const FONT = 'font-family="var(--sans)"';

// The card is a light product window (D-102: light windows carry the contrast), so it takes the shared module
// window's look (windows.css): white body, the subtle title bar, mint for the action. The values are the site's
// Step 2 card color names (styles/site.css), fixed steps because the site's theme roles are dark.
const LIGHT = [
  '--cm-surface:var(--cm-card-surface)', '--cm-surface-line:var(--cm-card-line)',
  '--cm-title:var(--cm-card-title)', '--cm-body:var(--cm-card-body)',
  '--cm-label:var(--cm-card-label)', '--cm-icon:var(--cm-card-label)',
  '--cm-chip:var(--cm-card-chip)', '--cm-chip-text:var(--cm-card-title)',
  '--cm-rule:var(--cm-card-line)', '--cm-box-line:var(--cm-card-line)',
  '--cm-control-line:var(--cm-card-control-line)', '--cm-ground:var(--cm-card-ground)',
  '--cm-action:var(--cm-card-accent)', '--cm-node:var(--cm-card-accent)',
  '--cm-bar:var(--cm-card-bar)', '--cm-dot:var(--cm-card-bar-dot)',
].join(';');
// The window's title bar: three dots and the app's name, as every shared module window opens (windows.css .bar)
const BAR_TITLE = 'Career Map · Riverton Workforce Center';
function bar(x0: number, y0: number, w: number, h: number, u: (n: number) => number, title = BAR_TITLE) {
  const dots = [0, 1, 2].map(i => `<circle cx="${+(x0 + u(16 + 4 + i * 16)).toFixed(2)}" cy="${+(y0 + u(h / 2)).toFixed(2)}" r="${u(4)}" fill="var(--cm-dot)"/>`).join('');
  return `<path d="M${x0} ${+(y0 + u(h)).toFixed(2)} V${+(y0 + u(10)).toFixed(2)} a${u(10)} ${u(10)} 0 0 1 ${u(10)} ${-u(10)} H${+(x0 + u(w - 10)).toFixed(2)} a${u(10)} ${u(10)} 0 0 1 ${u(10)} ${u(10)} V${+(y0 + u(h)).toFixed(2)} Z" fill="var(--cm-bar)"/>`
    + `<line x1="${x0}" y1="${+(y0 + u(h)).toFixed(2)}" x2="${+(x0 + u(w)).toFixed(2)}" y2="${+(y0 + u(h)).toFixed(2)}" stroke="var(--cm-rule)" stroke-width="${u(1)}"/>`
    + dots + `<text x="${+(x0 + u(68)).toFixed(2)}" y="${+(y0 + u(h / 2 + 5)).toFixed(2)}" fill="var(--cm-title)" font-size="${u(14)}" font-weight="600" ${FONT}>${title}</text>`;
}
const BAR_H = 40;

// Text widths in Inter at these sizes, measured in Chrome (canvas measureText) so tags hug their words.
const TEXT_W: Record<string, number> = { 'Electrical': 66, 'Safety codes': 76, Wiring: 42, 'Conduit bending': 100, '+ more': 41, 'Start pathway': 94 };

// lucide icon paths (lucide-react, 24px grid, stroke 2), the icons the site's components use
const ICON: Record<string, string> = {
  EXPERIENCE: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  EDUCATION: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  'SALARY RANGE': '<circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/>',
};
const ICON_PX = 20;

// The layout, top to bottom, in px from the card's top left
const BACK = { x: P, y: P, w: 32, h: 32 };
const BTN_W = TEXT_W['Start pathway'] + 2 * 12;
const BTN = { x: W - P - BTN_W, y: P, w: BTN_W, h: 32 };
const TAG_Y = P + 32 + G;
const TITLE_BASE = TAG_Y + 22 + 16 + 20;             // a 24px line under a 16px gap
const RULE_Y = TITLE_BASE + G - 4;
const BOX_Y = RULE_Y + G, BOX_GAP = 12, BOX_W = (W - 2 * P - 2 * BOX_GAP) / 3;
const BOX_H = 24 + ICON_PX + 8 + 12 + 10 + 16 + 8 + 12 + 16 + 14;
const LABEL_BASE = BOX_Y + 24 + ICON_PX + 8 + 10, VALUE_BASE = LABEL_BASE + 26, NOTE_BASE = VALUE_BASE + 18;
const SKILLS_BASE = BOX_Y + BOX_H + G + 10, CHIP_Y = SKILLS_BASE + 8;
const H = BAR_H + CHIP_Y + 22 + P;                   // the card fits its title bar and content

// Centered on the 253-unit box the scene gives the card, so it still opens out of the node at (200, 130)
const Y0 = +(16 + (253 - u(H)) / 2).toFixed(2);
const x = (px: number) => +(X0 + u(px)).toFixed(2), y = (px: number) => +(Y0 + u(px + BAR_H)).toFixed(2);

const label = (px: number, py: number, t: string, anchor = 'start') =>
  `<text x="${x(px)}" y="${y(py)}" text-anchor="${anchor}" fill="var(--cm-label)" font-size="${u(12)}" font-weight="600" letter-spacing=".06em" ${FONT}>${t}</text>`;
function tag(px: number, py: number, label: string, text = label) {
  const w = TEXT_W[label] + 16;
  return { w, svg: `<rect x="${x(px)}" y="${y(py)}" width="${u(w)}" height="${u(22)}" rx="${u(4)}" fill="var(--cm-chip)"/>`
    + `<text x="${x(px + 8)}" y="${y(py + 15.5)}" fill="var(--cm-chip-text)" font-size="${u(12)}" font-weight="400" ${FONT}>${text}</text>` };
}

// The cue rings around Start pathway (D-062 rule 5): two outlines that grow from 2px to 10px outside the button, with
// a 10px corner (the button's 6px plus the 4px it starts out, the design system's xl)
function ring(opacity: number) {
  const a = (k: string, from: number, to: number) => `<animate attributeName="${k}" values="${from};${to}" dur="1.8s" begin="indefinite" repeatCount="2"/>`;
  const o = (d: number) => ({ x: x(BTN.x - d), y: y(BTN.y - d), w: u(BTN.w + 2 * d), h: u(BTN.h + 2 * d) });
  const s = o(2), e = o(10), r = o(4);
  return `<rect class="cm-cta-ring" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${u(10)}" fill="none" stroke="var(--cm-node)" stroke-width="1" opacity="0">`
    + a('opacity', opacity, 0) + a('x', s.x, e.x) + a('y', s.y, e.y) + a('width', s.w, e.w) + a('height', s.h, e.h) + '</rect>';
}

function inner(): string {
  const out: string[] = [];
  out.push(`<g style="${LIGHT}">`);
  out.push(`<rect x="${X0}" y="${Y0}" width="${u(W)}" height="${u(H)}" rx="${u(10)}" fill="var(--cm-surface)" stroke="var(--cm-surface-line)" stroke-width="${u(1)}"/>`);
  out.push(bar(X0, Y0, W, BAR_H, u));
  out.push(`<rect x="${x(BACK.x)}" y="${y(BACK.y)}" width="${u(32)}" height="${u(32)}" rx="${u(6)}" fill="none" stroke="var(--cm-control-line)" stroke-width="${u(1)}"/>`);
  out.push(`<path d="M${x(P + 19)} ${y(P + 10)} L${x(P + 13)} ${y(P + 16)} L${x(P + 19)} ${y(P + 22)}" fill="none" stroke="var(--cm-icon)" stroke-width="${u(1.5)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  out.push(ring(0.4), ring(0.3));
  out.push(`<rect x="${x(BTN.x)}" y="${y(BTN.y)}" width="${u(BTN.w)}" height="${u(32)}" rx="${u(6)}" fill="var(--cm-action)"/>`);
  out.push(`<text x="${x(BTN.x + BTN.w / 2)}" y="${y(BTN.y + 21)}" text-anchor="middle" fill="var(--cm-on-action)" font-size="${u(14)}" font-weight="500" ${FONT}>Start pathway</text>`);
  out.push(tag(P, TAG_Y, 'Electrical').svg);
  out.push(`<text x="${x(P)}" y="${y(TITLE_BASE)}" fill="var(--cm-title)" font-size="${u(24)}" font-weight="600" letter-spacing="-0.02em" ${FONT}>Electrical Apprentice</text>`);
  out.push(`<line x1="${x(P)}" y1="${y(RULE_Y)}" x2="${x(W - P)}" y2="${y(RULE_Y)}" stroke="var(--cm-rule)" stroke-width="${u(1)}"/>`);
  const DETAILS: [string, string, string | null, number][] = [
    ['EXPERIENCE', 'Entry level', null, 600], ['EDUCATION', 'Apprenticeship', '+ on-the-job', 600], ['SALARY RANGE', '$43K – $63K', 'U.S. illustration', 700],
  ];
  DETAILS.forEach(([name, value, note, weight], i) => {
    // a box without a note centers its icon, label and value: half the note's 18px line lower
    const dy = note ? 0 : 9;
    const bx = P + i * (BOX_W + BOX_GAP), cx = bx + BOX_W / 2;
    out.push(`<rect x="${x(bx)}" y="${y(BOX_Y)}" width="${u(BOX_W)}" height="${u(BOX_H)}" rx="${u(6)}" fill="var(--cm-ground)" stroke="var(--cm-box-line)" stroke-width="${u(1)}"/>`);
    out.push(`<g data-icon="" transform="translate(${x(cx - ICON_PX / 2)} ${y(BOX_Y + 24 + dy)}) scale(${+(u(ICON_PX) / 24).toFixed(4)})" fill="none" stroke="var(--cm-icon)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</g>`);
    out.push(label(cx, LABEL_BASE + dy, name, 'middle'));
    out.push(`<text x="${x(cx)}" y="${y(VALUE_BASE + dy)}" text-anchor="middle" fill="var(--cm-title)" font-size="${u(16)}" font-weight="${weight}" ${FONT}>${value}</text>`);
    if (note) out.push(`<text x="${x(cx)}" y="${y(NOTE_BASE)}" text-anchor="middle" fill="var(--cm-body)" font-size="${u(12)}" font-weight="400" ${FONT}>${note}</text>`);
  });
  out.push(label(P, SKILLS_BASE, 'SKILLS'));
  let cx = P;
  for (const s of ['Safety codes', 'Wiring', 'Conduit bending', '+ more']) { const t = tag(cx, CHIP_Y, s); out.push(t.svg); cx += t.w + 8; }
  return out.join('');
}

const box = (b: { x: number; y: number; w: number; h: number }) => [x(b.x), y(b.y), u(b.w), u(b.h)];

export const CARD = {
  PX_PER_UNIT, X: X0, W: u(W), PADDING: P, GAPS: [G, 16, BOX_GAP, 8],
  Y: Y0, H: u(H),
  START: box(BTN),          // the Start pathway click area, [x, y, width, height] in units
  BACK: box(BACK),          // the back caret's click area
  inner,
};


