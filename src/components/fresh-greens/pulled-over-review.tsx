import Image from "next/image";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { PhoneFrame } from "@/components/fresh-greens";
import { CommandIcon } from "@/components/myles-97/command-icon";
import { PulledOverExit } from "./pulled-over-exit";
import styles from "./pulled-over-journey.module.css";

// The native carousel has five pages. Only page four depends on the answer.
// Scroll distances are in points on the 430 × 932 simulator.
const pages = [
  {
    image: "officer",
    title: "Officer or trooper?",
    note: "Use the arrows to browse all five pages. “What you can say” is on page four.",
    alt: "Know the difference. Two illustrations compare an officer and a trooper by their hats, uniforms, and patrol cars.",
    scroll: 0,
  },
  {
    image: "stopped",
    title: "After you’ve stopped",
    note: "Scroll inside the phone to see all four steps.",
    alt: "A car under a streetlight. The app lists four steps covering where to stop, the interior light, the window, and hand placement.",
    scroll: 101,
  },
  {
    image: "provide",
    title: "What to provide",
    note: "If you’ve saved your insurance details in Fresh Greens, they appear here too.",
    alt: "The app illustrates a driver’s license, registration, and proof of insurance.",
    scroll: 0,
  },
  {
    image: "say-nc",
    title: "What you can say",
    note: "Example for a North Carolina permit holder",
    alt: "What you can say. The North Carolina example shows a driver speaking with an officer. The app highlights a sample disclosure and what to ask next.",
    scroll: 212,
  },
  {
    image: "know",
    title: "Know your rights",
    note: "Scroll inside the phone to read all six points.",
    alt: "A gavel above the app’s guidance on silence, documents, searches, recording, leaving, and asking about the stop.",
    scroll: 259,
  },
];
const noFirearm = {
  image: "say",
  note: "After “No,” the review skips the firearm guidance.",
  title: "What you can say",
  alt: "What you can say after answering “No”. The app shows two points without a firearm disclosure.",
  scroll: 0,
};
const capture = (image: string) => `/projects/fresh-greens/v2/pulled-over-${image}.png`;

type ReviewProps = {
  enhanced: boolean;
  showFirearm: boolean;
  index: number;
  onPageChange: (index: number) => void;
  onBack: () => void;
  onRestart: () => void;
};

export function PulledOverReview({
  enhanced, showFirearm, index, onPageChange, onBack, onRestart,
}: ReviewProps) {
  const [expanded, setExpanded] = useState(false);
  const viewer = useRef<HTMLDialogElement>(null);
  const enlarge = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const page = pages[index].image === "say-nc" && !showFirearm ? noFirearm : pages[index];
  const showScript = page.image === "say-nc";
  const first = index === 0;
  const last = index === pages.length - 1;
  const progress = `${index + 1} of ${pages.length}`;

  function turn(delta: number) {
    onPageChange(Math.max(0, Math.min(index + delta, pages.length - 1)));
  }

  // Keep the current scroll position and page when moving the same phone
  // into the top layer, just as in the Weeksville walkthrough.
  function setViewer(open: boolean) {
    const dialog = viewer.current;
    if (!dialog) return;
    const region = scroll.current;
    const fraction = region ? region.scrollTop / Math.max(1, region.scrollHeight - region.clientHeight) : 0;
    const articleTop = window.scrollY;
    dialog.close();
    flushSync(() => setExpanded(open));
    if (open) {
      dialog.showModal();
      close.current?.focus({ preventScroll: true });
    } else {
      dialog.show();
      enlarge.current?.focus({ preventScroll: true });
      window.scrollTo({ top: articleTop, behavior: "instant" });
    }
    if (region) region.scrollTop = fraction * (region.scrollHeight - region.clientHeight);
  }

  function backToContact() {
    if (expanded) setViewer(false);
    onBack();
  }

  function onPageKey(event: React.KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    // The scroll region is replaced on every turn. Keep keyboard navigation
    // on a persistent control instead of dropping focus back to the document.
    if (event.target === scroll.current) next.current?.focus({ preventScroll: true });
    turn(event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <>
      <div className={`fg-pulled-copy ${styles.copy}`} data-review>
        <div className={styles.pager} role="group" aria-label="Review pages" onKeyDown={onPageKey}>
          {enhanced && (
            <button type="button" className="reader-control" aria-label="Previous review page"
              aria-disabled={first} onClick={() => turn(-1)}>
              <CommandIcon name="back" />
            </button>
          )}
          <div role="status" aria-atomic="true">
            <span>{progress}</span>
            <p className="fg-pulled-decision">{page.title}</p>
          </div>
          {enhanced && (
            <button type="button" className="reader-control" ref={expanded ? null : next} aria-label="Next review page"
              aria-disabled={last} onClick={() => turn(1)}>
              <CommandIcon name="next" />
            </button>
          )}
        </div>
        <p className={showScript ? styles.example : "fg-pulled-detail"}>{page.note}</p>
        {showScript && (
          <blockquote className={styles.script}>“Officer, I have a valid concealed carry permit and am currently carrying a firearm.”</blockquote>
        )}
      </div>
      <div className={`fg-pulled-phone ${styles.reviewPhone}`}>
        <dialog open ref={viewer} className={styles.viewer}
          role={expanded ? "dialog" : "region"} aria-label="Illustrated guidance"
          onKeyDown={onPageKey}
          onCancel={event => { event.preventDefault(); setViewer(false); }}>
          {expanded && (
            <div className={styles.toolbar}>
              <button type="button" className="reader-control" ref={close} aria-label="Return to case study" onClick={() => setViewer(false)}>
                Return<span className={styles.returnLabel}> to case study</span>
              </button>
              <span role="status" aria-atomic="true">{progress} · {page.title}
                {showScript && <small>{page.note}</small>}
                {page.scroll > 0 && <small>Scroll inside the phone</small>}</span>
            </div>
          )}
          <PhoneFrame variant="screenshot">
            <div className={styles.pageBody}>
              <Image src={capture(page.image)} alt={page.alt} width={1290} height={2796}
                unoptimized className="fg-feature-shot" />
              {page.scroll > 0 && (
                <div className={styles.scroll} ref={scroll} key={page.image} tabIndex={0}
                  role="region" aria-label={`Scroll through ${page.title}`}>
                  <div className={styles.art}>
                    <Image src={capture(page.image)} alt="" width={1290} height={2796} unoptimized />
                  </div>
                  <div className={styles.words} style={{ aspectRatio: `430 / ${794 - 510 + page.scroll}` }}>
                    <Image src={capture(page.image + "-scrolled")} alt="" width={1290} height={2796} unoptimized />
                  </div>
                </div>
              )}
            </div>
            {enhanced && (
              <>
                <div className={styles.phonePager}>
                  <span aria-hidden="true" style={{ backgroundImage: `url(${capture(page.image)})` }} />
                  <button type="button" className={`${styles.target} ${styles.prev}`}
                    aria-label="Previous page on phone" tabIndex={expanded ? 0 : -1}
                    aria-disabled={first} onClick={() => turn(-1)} />
                  <button type="button" className={`${styles.target} ${styles.next}`}
                    aria-label="Next page on phone" ref={expanded ? next : null} tabIndex={expanded ? 0 : -1}
                    aria-disabled={last} onClick={() => turn(1)} />
                </div>
                <div className={styles.reviewActions}>
                  <button type="button" className={styles.contactLink} onClick={backToContact}>
                    <span>Back to contact</span>
                  </button>
                  <PulledOverExit recording onExit={() => {
                    if (expanded) setViewer(false);
                    onRestart();
                  }} />
                </div>
              </>
            )}
          </PhoneFrame>
        </dialog>
      </div>
      <div className={`fg-pulled-interaction ${styles.interaction}`} hidden={!enhanced}>
        <div className={`fg-pulled-controls ${styles.controls}`} role="group" aria-label="Review controls">
          <button type="button" className="fg-pulled-control fg-pulled-control--restart reader-control" onClick={onRestart}>Restart</button>
          <button type="button" ref={enlarge} className={`fg-pulled-control reader-control ${styles.enlarge}`}
            aria-label="Enlarge Review screenshot" aria-haspopup="dialog" title="Enlarge review" onClick={() => setViewer(true)}>
            <CommandIcon name="enlarge" />
            <span>Enlarge</span>
          </button>
        </div>
      </div>
      <noscript>
        <ol>
          {pages.map(item => (
            <li key={item.image}>
              <a href={capture(item.image)}>{item.title}</a>
              {item.scroll > 0 && <> · <a href={capture(item.image + "-scrolled")}>Read the rest</a></>}
            </li>
          ))}
        </ol>
      </noscript>
    </>
  );
}
