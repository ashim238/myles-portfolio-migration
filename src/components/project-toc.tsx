"use client";

import { CommandIcon } from "@/components/myles-97/command-icon";
import { useEffect, useRef, useState, useCallback } from "react";
import type { ProjectChapterEntry } from "@/lib/project-chapters";

type ProjectTocItem = Pick<ProjectChapterEntry, "id" | "title"> & {
  stage?: string;
  previousId?: string;
};

type ProjectTocProps = {
  sections: readonly ProjectTocItem[];
  readingEndId?: string;
  trackHeadingOffset?: boolean;
};

// An old bookmark should select and position the current chapter, too.
function chapterIdForHash(sections: readonly ProjectTocItem[], hash: string) {
  let id: string;
  try { id = decodeURIComponent(hash.slice(1)); } catch { return ""; }
  return id && (sections.find(section => section.previousId === id)?.id ?? id);
}

const WORDS_PER_MIN = 225;

function formatReadout(progress: number, totalMin: number): string {
  if (progress >= 1) return "Finished";
  const pct = Math.min(99, Math.round(progress * 100));
  if (pct <= 0) return `${Math.max(1, totalMin)} min read`;
  const left = Math.max(0, Math.ceil(totalMin * (1 - progress)));
  return `${pct}% · ${left} min left`;
}

function completeChapterTitle(chapter: ProjectTocItem) {
  return chapter.stage
    ? `${chapter.stage}: ${chapter.title}`
    : chapter.title;
}

function displayChapterTitle(title: string) {
  // Chapters can carry a numbered action in their full heading. The ToC
  // already supplies its own ordinal, so repeating it makes the compact
  // navigation harder to scan, especially on a narrow screen.
  return title.replace(/^\d+\.\s+/, "");
}

export function ProjectToc({ sections, readingEndId, trackHeadingOffset = false }: ProjectTocProps) {
  const [activeId, setActiveId] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const activeIdRef = useRef("");
  const tocRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLAnchorElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const backTopRef = useRef<HTMLButtonElement>(null);
  const reducedRef = useRef(false);
  const requestedActiveIdRef = useRef("");
  const enhancementPartsRef = useRef({
    sections: false,
    sticky: false,
    resize: false,
  });

  useEffect(() => {
    const nav = tocRef.current;
    const list = listRef.current;
    if (!nav || !list) return;

    const updateOverflowCue = () => {
      const maxScroll = Math.max(0, list.scrollWidth - list.clientWidth);
      const atStart = list.scrollLeft <= 2;
      const atEnd = list.scrollLeft >= maxScroll - 2;
      const overflow = maxScroll > 2;

      nav.dataset.tocOverflow = !overflow
        ? "none"
        : atStart
          ? "end"
          : atEnd
            ? "start"
            : "both";
    };

    updateOverflowCue();
    list.addEventListener("scroll", updateOverflowCue, { passive: true });
    window.addEventListener("resize", updateOverflowCue);

    return () => {
      list.removeEventListener("scroll", updateOverflowCue);
      window.removeEventListener("resize", updateOverflowCue);
      delete nav.dataset.tocOverflow;
    };
  }, [sections]);

  const updateEnhancement = useCallback(
    (part: keyof typeof enhancementPartsRef.current, ready: boolean) => {
      enhancementPartsRef.current[part] = ready;
      const toc = tocRef.current;
      if (!toc) return;

      if (Object.values(enhancementPartsRef.current).every(Boolean)) {
        toc.dataset.tocReady = "true";
      } else {
        delete toc.dataset.tocReady;
      }
    },
    [],
  );

  const commitActiveId = useCallback((id: string) => {
    if (!id || activeIdRef.current === id) return;
    activeIdRef.current = id;
    setActiveId(id);
  }, []);

  useEffect(() => () => {
    const toc = tocRef.current;
    if (toc) delete toc.dataset.tocReady;
  }, []);

  // Confirm the chapter anchors exist before the enhanced mobile control
  // replaces the server-rendered list. Active chapter tracking is handled by
  // the reading playhead below so it remains correct inside long chapters in
  // both scroll directions.
  useEffect(() => {
    const sectionEls = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean) as HTMLElement[];

    updateEnhancement("sections", sectionEls.length === sections.length);
    return () => {
      updateEnhancement("sections", false);
    };
  }, [sections, updateEnhancement]);

  // Track sticky state via sentinel element
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (
      !sentinel ||
      typeof window.IntersectionObserver !== "function"
    ) {
      updateEnhancement("sticky", false);
      return;
    }

    let observer: IntersectionObserver | undefined;
    try {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsSticky(!entry.isIntersecting);
        },
        { threshold: 0 },
      );
      observer.observe(sentinel);
    } catch {
      observer?.disconnect();
      updateEnhancement("sticky", false);
      return;
    }

    updateEnhancement("sticky", true);
    return () => {
      observer?.disconnect();
      updateEnhancement("sticky", false);
    };
  }, [updateEnhancement]);

  // ── The reading instrument ──────────────────────────────────────────────
  // A scroll-driven loop fills each section's rail as you read through it,
  // marks passed sections "read", drives the overall progress var, and
  // updates the reading-time readout. All writes are direct DOM mutations
  // (CSS custom properties + textContent) so high-frequency scroll updates
  // never trigger a React re-render. activeId stays React state because it
  // changes at most once per section.
  useEffect(() => {
    reducedRef.current =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const nav = tocRef.current;
    const list = listRef.current;
    if (!nav || !list) return;
    if (typeof window.ResizeObserver !== "function") {
      updateEnhancement("resize", false);
      return;
    }

    const article = nav.closest<HTMLElement>(".project-page") ?? document.body;

    // Reading time, measured once from the rendered article copy.
    const words = (article.innerText || "").trim().split(/\s+/).length;
    const totalMin = Math.max(1, Math.round(words / WORDS_PER_MIN));

    // Section anchors, in document order. Bounds are remeasured whenever the
    // layout changes (image loads, font swaps, viewport resize).
    let starts: number[] = [];
    let headingOffset = 0;
    let anchorIds: string[] = [];
    let regionStart = 0;
    let regionEnd = 1;

    const chromeHeight = () =>
      getComputedStyle(nav).getPropertyValue("--toc-side-index").trim() === "1"
        ? document.querySelector(".reader-header")?.getBoundingClientRect().height || 48
        : nav.getBoundingClientRect().height || 48;

    const measure = () => {
      const anchors = sections
        .map((s) => document.getElementById(s.id))
        .filter(Boolean) as HTMLElement[];
      if (anchors.length === 0) return;

      const pageY = window.scrollY;
      starts = anchors.map((el) => el.getBoundingClientRect().top + pageY);
      anchorIds = anchors.map((el) => el.id);
      // Match the landing position of a chapter jump when scrolling by hand.
      headingOffset = trackHeadingOffset
        ? parseFloat(getComputedStyle(anchors[0]).scrollMarginTop) || 0
        : 0;

      // The reading region can extend past the last visible TOC chapter when
      // several later sections are intentionally grouped under one chapter.
      const endAnchor =
        (readingEndId ? document.getElementById(readingEndId) : null) ??
        anchors[anchors.length - 1];
      const lastSection =
        endAnchor.closest<HTMLElement>(".project-section") ??
        endAnchor.closest<HTMLElement>("section") ??
        endAnchor;
      const lastRect = lastSection.getBoundingClientRect();
      regionStart = starts[0];
      regionEnd = lastRect.bottom + pageY;
    };

    const items = Array.from(
      list.querySelectorAll<HTMLLIElement>(".project-toc-item")
    );
    const readouts = Array.from(
      nav.querySelectorAll<HTMLElement>(".js-toc-readout")
    );
    const backTop = backTopRef.current;

    let frame = 0;
    let lastReadout = "";
    let lastBackTop = false;

    const render = () => {
      frame = 0;
      if (starts.length === 0) return;

      // The reading "playhead": a line just below the sticky bar, so a section
      // counts as read once its text has cleared the chrome.
      const navH = chromeHeight();
      const playhead = window.scrollY + navH + 8;

      const activeLine = Math.max(playhead, window.scrollY + headingOffset + 1);
      let currentChapterIndex = 0;
      for (let index = 0; index < starts.length; index += 1) {
        if (activeLine < starts[index]) break;
        currentChapterIndex = index;
      }
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const atBottom = maxScroll > 2 && window.scrollY >= maxScroll - 2;
      if (atBottom) {
        currentChapterIndex = starts.length - 1;
      }
      const hashId = chapterIdForHash(sections, window.location.hash);
      const hashIndex = anchorIds.indexOf(hashId);
      if (hashIndex >= 0) {
        const hashTop = starts[hashIndex] - window.scrollY;
        const hashBandEnd = navH + Math.max(80, window.innerHeight * 0.25);
        if (hashTop >= navH - 8 && hashTop <= hashBandEnd) {
          currentChapterIndex = hashIndex;
          if (requestedActiveIdRef.current === hashId) {
            requestedActiveIdRef.current = "";
          }
        }
      }
      const requestedIndex = anchorIds.indexOf(requestedActiveIdRef.current);
      if (requestedIndex >= 0) {
        currentChapterIndex = requestedIndex;
      }
      const hasUsableChapterGeometry =
        starts.length === 1 ||
        starts.some(
          (start, index) => index > 0 && start - starts[index - 1] > 1,
        );
      if (hasUsableChapterGeometry) {
        commitActiveId(anchorIds[currentChapterIndex] ?? "");
      }

      // The last paragraph may never reach the sticky header on tall screens.
      const end = maxScroll > 2 ? Math.min(regionEnd, maxScroll + navH + 8) : regionEnd;
      const progressBetween = (start: number, stop: number) =>
        atBottom ? 1 : Math.min(1, Math.max(0, (playhead - start) / Math.max(1, stop - start)));
      const overall = progressBetween(regionStart, end);
      nav.style.setProperty("--toc-progress", overall.toFixed(4));

      for (let i = 0; i < items.length; i++) {
        const a = starts[i];
        const fill = progressBetween(a, starts[i + 1] ?? end);
        const item = items[i];
        item.style.setProperty("--seg-fill", fill.toFixed(4));
        item.classList.toggle("project-toc-item--read", fill >= 0.999);
      }

      const next = formatReadout(overall, totalMin);
      if (next !== lastReadout) {
        readouts.forEach((el) => {
          el.textContent = next;
        });
        lastReadout = next;
      }

      // Reveal "back to top" once the reader is well past the fold.
      if (backTop) {
        const show = window.scrollY > window.innerHeight * 1.2;
        if (show !== lastBackTop) {
          backTop.classList.toggle("reading-top--show", show);
          backTop.setAttribute("aria-hidden", show ? "false" : "true");
          backTop.tabIndex = show ? 0 : -1;
          lastBackTop = show;
        }
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(render);
    };

    const onScrollEnd = () => {
      const requestedId = requestedActiveIdRef.current;
      const requested = requestedId
        ? document.getElementById(requestedId)
        : null;
      if (requested) {
        const navH = chromeHeight();
        const targetTop = requested.getBoundingClientRect().top;
        const targetBandEnd = navH + Math.max(80, window.innerHeight * 0.25);
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        const targetReached =
          (targetTop >= navH - 8 && targetTop <= targetBandEnd) ||
          (maxScroll > 2 && window.scrollY >= maxScroll - 2);
        if (targetReached) requestedActiveIdRef.current = "";
      }
      onScroll();
    };

    // Remeasure when the article's height changes (images, fonts, expands).
    let ro: ResizeObserver | undefined;
    try {
      ro = new ResizeObserver(() => {
        measure();
        render();
      });
      ro.observe(article);
    } catch {
      ro?.disconnect();
      updateEnhancement("resize", false);
      return;
    }

    measure();
    render();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd, { passive: true });
    updateEnhancement("resize", true);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      ro?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      updateEnhancement("resize", false);
    };
  }, [sections, readingEndId, trackHeadingOffset, updateEnhancement, commitActiveId]);

  // On narrow screens enhancement collapses the initially visible chapter
  // list after native fragment positioning. Reconcile that one layout change
  // inside this document; never pull an embedding page or override user input.
  useEffect(() => {
    const hash = window.location.hash;
    const id = chapterIdForHash(sections, hash);
    if (!id || tocRef.current?.dataset.tocReady !== "true") return;
    // A return link keeps native fragment focus. Position its example as a
    // whole so the reader can still see the context above the link.
    const anchor = document.getElementById(id);
    const context = anchor?.closest<HTMLElement>("[data-reader-return-context]");
    if (!anchor) return;
    if (!context && !anchor.hasAttribute("data-reader-fragment") && !sections.some(section => section.id === id)) return;
    let interrupted = false;
    const stop = () => { interrupted = true; };
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    inputs.forEach(type => window.addEventListener(type, stop, { passive: true }));
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (interrupted || window.location.hash !== hash) return;
        const target = context ?? anchor;
        if (!target.isConnected) return;
        const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        const top = target.getBoundingClientRect().top - offset;
        // On a short screen or at large text sizes, prioritize the link.
        const linkBottom = context ? anchor.getBoundingClientRect().bottom - window.innerHeight + 16 : top;
        window.scrollTo({
          top: window.scrollY + Math.max(top, linkBottom),
          behavior: "instant",
        });
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      inputs.forEach(type => window.removeEventListener(type, stop));
    };
  }, [sections]);

  // Move only the chapter strip. scrollIntoView also scrolls its ancestors,
  // which can pull the article (or an embedding frame) away from a hash target.
  useEffect(() => {
    const item = activeItemRef.current;
    const list = listRef.current;
    if (!item || !list || list.scrollWidth <= list.clientWidth ||
        list.clientWidth === 0 || typeof list.scrollTo !== "function") return;
    const itemBox = item.getBoundingClientRect();
    const listBox = list.getBoundingClientRect();
    list.scrollTo({
      left: list.scrollLeft + itemBox.left - listBox.left -
        (list.clientWidth - itemBox.width) / 2,
      behavior: reducedRef.current ? "auto" : "smooth",
    });
  }, [activeId]);

  const handleClick = useCallback(
    (id: string) => {
      requestedActiveIdRef.current = id;
      commitActiveId(id);
      setIsOpen(false);
      if (isOpen) {
        window.requestAnimationFrame(() => toggleRef.current?.focus({ preventScroll: true }));
      }
    },
    [isOpen, commitActiveId],
  );

  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: reducedRef.current ? "auto" : "smooth",
    });
  }, []);

  // Roving keyboard navigation: arrows/Home/End move focus between links;
  // Enter follows each link's native fragment behavior.
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLAnchorElement>, index: number) => {
      const last = sections.length - 1;
      let target: number;
      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
          target = index >= last ? 0 : index + 1;
          break;
        case "ArrowUp":
        case "ArrowLeft":
          target = index <= 0 ? last : index - 1;
          break;
        case "Home":
          target = 0;
          break;
        case "End":
          target = last;
          break;
        case "Escape":
          if (!isOpen) return;
          event.preventDefault();
          setIsOpen(false);
          toggleRef.current?.focus();
          return;
        default:
          return;
      }
      event.preventDefault();
      const links = listRef.current?.querySelectorAll<HTMLAnchorElement>(".project-toc-link");
      links?.[target]?.focus();
    },
    [sections.length, isOpen]
  );

  const activeIndex = sections.findIndex((s) => s.id === activeId);
  const activeChapter = sections[activeIndex >= 0 ? activeIndex : 0];
  const activeTitle = activeChapter
    ? completeChapterTitle(activeChapter)
    : "";
  const activeNum = String(activeIndex >= 0 ? activeIndex + 1 : 1).padStart(2, "0");

  return (
    <>
      {/* Sentinel: sits right above the ToC in document flow. When it scrolls
          out of view the ToC has become sticky. */}
      <div ref={sentinelRef} className="project-toc-sentinel" aria-hidden="true" />

      <nav
        ref={tocRef}
        className={`project-toc${isSticky ? " project-toc--sticky" : ""}`}
        aria-label="Case study chapters"
      >
        <p className="book-index-label" aria-hidden="true">Contents</p>
        {/* Mobile: collapsed current-section bar. The overall progress fills
            the hairline beneath it. */}
        <button
          ref={toggleRef}
          className="project-toc-toggle reader-control"
          onClick={() => setIsOpen(!isOpen)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && isOpen) {
              event.preventDefault();
              setIsOpen(false);
            }
          }}
          aria-expanded={isOpen}
          aria-controls="project-toc-list"
          aria-label={activeTitle || "Case study chapters"}
        >
          <span className="project-toc-toggle-label">
            <span className="project-toc-num">{activeNum}</span>
            <span className={`project-toc-active-title${activeChapter?.stage ? " project-toc-active-title--short" : ""}`}>
              {activeChapter?.stage ? (
                <>
                  <span className="project-toc-stage">{activeChapter.stage}</span>
                  <span className="project-toc-separator" aria-hidden="true">
                    :{" "}
                  </span>
                </>
              ) : null}
              <span className="project-toc-title">
                {activeChapter ? displayChapterTitle(activeChapter.title) : ""}
              </span>
            </span>
          </span>
          <span className="project-toc-toggle-end">
            <CommandIcon name="down" size={12} className={`project-toc-chevron${isOpen ? " project-toc-chevron--open" : ""}`} />
          </span>
        </button>

        <div className="project-toc-track">
          {/* Section list — always visible on desktop, toggled on mobile */}
          <ol
            ref={listRef}
            id="project-toc-list"
            className={`project-toc-list${isOpen ? " project-toc-list--open" : ""}`}
            role="list"
            aria-describedby="project-toc-help"
          >
            {sections.map((section, i) => {
              const isActive = section.id === activeId;
              const num = String(i + 1).padStart(2, "0");

              return (
                <li key={section.id} className="project-toc-item" style={{ "--toc-i": i } as React.CSSProperties}>
                  <a
                    ref={isActive ? activeItemRef : undefined}
                    href={`#${section.id}`}
                    className={`project-toc-link reader-control${isActive ? " project-toc-link--active" : ""}`}
                    onClick={() => handleClick(section.id)}
                    onKeyDown={(event) => handleKeyDown(event, i)}
                    aria-current={isActive ? "true" : undefined}
                    aria-label={completeChapterTitle(section)}
                    title={completeChapterTitle(section)}
                  >
                    <span className="project-toc-dot" aria-hidden="true" />
                    <span className="project-toc-num">{num}.</span>
                    <span className={`project-toc-text${section.stage ? " project-toc-text--short" : ""}`}>
                      {section.stage ? (
                        <>
                          <span className="project-toc-stage">{section.stage}</span>
                          <span className="project-toc-separator" aria-hidden="true">
                            :{" "}
                          </span>
                        </>
                      ) : null}
                      <span className="project-toc-title">
                        {displayChapterTitle(section.title)}
                      </span>
                    </span>
                    <span className="project-toc-rail" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ol>

          {/* Reading-position readout (desktop). Decorative — the section list
              already conveys position to assistive tech. */}
          <span
            className="project-toc-readout js-toc-readout"
            aria-hidden="true"
          />
        </div>

        {/* Overall progress hairline along the bottom edge of the sticky bar. */}
        <span className="project-toc-progress" aria-hidden="true" />

        <p id="project-toc-help" className="project-toc-help">
          Arrow keys move between chapters. Home and End jump to the ends.
        </p>
      </nav>

      {/* Polite live region: announces the section you've scrolled into so the
          progress the spine shows visually is also perceivable non-visually. */}
      <div className="project-toc-live" role="status" aria-live="polite">
        {activeId ? `Now reading: ${activeTitle}` : ""}
      </div>

      {/* Quiet return for long reads. Hidden (and untabbable) until scrolled. */}
      <button
        ref={backTopRef}
        type="button"
        className="reading-top reader-control"
        onClick={scrollToTop}
        aria-label="Back to top"
        aria-hidden="true"
        tabIndex={-1}
      >
        <CommandIcon name="to-top" />
      </button>
    </>
  );
}
