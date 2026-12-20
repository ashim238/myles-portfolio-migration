"use client";

import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { CommandIcon } from "@/components/myles-97/command-icon";
import type { ReactNode } from "react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLightbox } from "@/components/lightbox-provider";
import { ExpandableImage } from "@/components/expandable-image";
import {
  UF_ASSETS,
  type UfAsset,
  type UfTiledAsset,
} from "@/lib/understandingfafsa-assets";

function isTiledAsset(asset: UfAsset | UfTiledAsset): asset is UfTiledAsset {
  return "tiles" in asset;
}

function CaptureImage({
  asset,
  alt,
  sizes,
}: {
  asset: UfAsset | UfTiledAsset;
  alt: string;
  sizes: string;
}) {
  if (!isTiledAsset(asset)) {
    return (
      <ExpandableImage
        src={asset.src}
        alt={alt}
        width={asset.width}
        height={asset.height}
        sizes={sizes}
        style={{
          width: "100%",
          height: "auto",
          display: "block",
          borderRadius: "0.35rem",
        }}
      />
    );
  }

  return (
    <div
      className="uf-tiled-capture"
      role="img"
      aria-label={alt}
      style={{ display: "flex", flexDirection: "column" }}
    >
      {asset.tiles.map((tile) => (
        <Image
          key={tile.src}
          src={tile.src}
          alt=""
          width={tile.width}
          height={tile.height}
          sizes={sizes}
          loading="lazy"
          fetchPriority="low"
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      ))}
    </div>
  );
}

type EmailPhoneFrameProps = {
  children: ReactNode;
  tilt?: number;
  scrollable?: boolean;
  scrollLabel?: string;
};

export function EmailPhoneFrame({
  children,
  tilt = 0,
  scrollable = false,
  scrollLabel,
}: EmailPhoneFrameProps) {
  return (
    <div
      className="uf-phone"
      style={{ "--uf-phone-tilt": `${tilt}deg` } as React.CSSProperties}
    >
      <div className="uf-phone-bezel">
        <span className="uf-phone-notch" aria-hidden="true" />
        <div
          className={`uf-phone-screen${scrollable ? " uf-phone-screen--scroll" : ""}`}
          role={scrollable ? "region" : undefined}
          tabIndex={scrollable ? 0 : undefined}
          aria-label={scrollable ? scrollLabel : undefined}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

const BEFORE_AFTER = [
  {
    asset: UF_ASSETS.mobileBefore,
    alt: "Old newsletter template on mobile before the redesign, full scroll.",
    label: "Original newsletter",
    opening: "mobile-before-opening.webp",
    originalLabel: "prior newsletter",
    tilt: -2,
  },
  {
    asset: UF_ASSETS.mobileAfter,
    alt: "Redesigned newsletter on mobile with updated hierarchy and brand system, full scroll.",
    label: "Redesigned newsletter",
    opening: "mobile-after-opening.webp",
    originalLabel: "redesigned newsletter",
    tilt: 2,
  },
] as const;

function OriginalCapture({ asset, label, alt }: { asset: UfAsset | UfTiledAsset; label: string; alt: string }) {
  const { openLightbox } = useLightbox();
  const src = isTiledAsset(asset) ? asset.originalSrc : asset.src;
  return (
    <a
      className="uf-original-capture reader-control"
      href={src}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open original ${label} capture`}
      aria-haspopup="dialog"
      onClick={(event) => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        openLightbox(src, alt, asset.width, asset.height, { initialView: "read", unoptimized: true });
      }}
    >
      Open original capture
      <CommandIcon name="enlarge" />
    </a>
  );
}

export function BeforeAfterPhones() {
  return (
    <div className="uf-before-after">
      {BEFORE_AFTER.map((item) => (
        <figure key={item.label} className="uf-before-after-item">
          <figcaption className="uf-before-after-label">
            <strong>{item.label}</strong>
          </figcaption>
          <div className="uf-newsletter-excerpt">
            <Image
              src={`/projects/understandingfafsa/display/${item.opening}`}
              alt={item.alt.replace(", full scroll.", ". Opening excerpt.")}
              width={item.asset.width}
              height={Math.ceil(item.asset.width * 1.25)}
              unoptimized
              loading="lazy"
            />
          </div>
          <OriginalCapture asset={item.asset} label={item.originalLabel} alt={item.alt} />
        </figure>
      ))}
    </div>
  );
}

const GALLERY_BLOCKS = [
  {
    asset: UF_ASSETS.modular.header,
    alt: "Newsletter header block with FAFSA banner, wave divider, and brand lockup.",
    offset: "0%",
    rotate: -0.8,
  },
  {
    asset: UF_ASSETS.modular.reading,
    alt: "Lead story block on college costs with emoji header and structured bullets.",
    offset: "3%",
    rotate: 0.5,
  },
  {
    asset: UF_ASSETS.modular.related,
    alt: "Related reading section with news icon and orange link accents.",
    offset: "5%",
    rotate: 0.9,
  },
  {
    asset: UF_ASSETS.modular.best,
    alt: "Curated reading block with trophy icon and branded link styling.",
    offset: "2%",
    rotate: -0.5,
  },
  {
    asset: UF_ASSETS.modular.students,
    alt: "Student-focused content block with audience segmentation for juniors and seniors.",
    offset: "4%",
    rotate: 0.6,
  },
  {
    asset: UF_ASSETS.modular.guides,
    alt: "Guide cards section linking to downloadable resources.",
    offset: "3%",
    rotate: 0.7,
  },
  {
    asset: UF_ASSETS.modular.closer,
    alt: "Footer block with subscribe CTA, social links, and The New School branding.",
    offset: "2%",
    rotate: -0.6,
  },
] as const;

export function ModularBlockGallery() {
  return (
    <div className="uf-gallery" aria-label="Modular newsletter block stack">
      {GALLERY_BLOCKS.map((block, index) => (
        <div
          key={block.asset.src}
          className="uf-gallery-card"
          style={
            {
              "--uf-gallery-offset": block.offset,
              "--uf-gallery-rotate": `${block.rotate}deg`,
              "--uf-gallery-index": index,
            } as React.CSSProperties
          }
        >
          <ExpandableImage
            src={block.asset.src}
            alt={block.alt}
            width={block.asset.width}
            height={block.asset.height}
            sizes="(max-width: 700px) 88vw, (max-width: 1000px) 46vw, 420px"
            style={{ width: "100%", height: "auto", display: "block", borderRadius: "0.35rem" }}
          />
        </div>
      ))}
    </div>
  );
}

/* ── Newsletter composer ─────────────────────────────── */

type ComposerBlockId =
  | "header"
  | "reading"
  | "related"
  | "best"
  | "students"
  | "guides"
  | "closer";

const PINNED_TOP: ComposerBlockId = "header";
const PINNED_BOTTOM: ComposerBlockId = "closer";
const SWAPPABLE_IDS: ComposerBlockId[] = ["reading", "related", "best", "students", "guides"];

type ComposerBlock = {
  id: ComposerBlockId;
  name: string;
  role: string;
  asset: UfAsset;
  alt: string;
};

const COMPOSER_BLOCKS: readonly ComposerBlock[] = [
  { id: "header", name: "Header", role: "Newsletter banner", asset: UF_ASSETS.modular.header, alt: "Newsletter header block: FAFSA banner, wave divider, brand lockup." },
  { id: "reading", name: "Lead story", role: "Headline and story", asset: UF_ASSETS.modular.reading, alt: "Lead story block: emoji header, structured bullets, orange link accents." },
  { id: "related", name: "Related reading", role: "More on this topic", asset: UF_ASSETS.modular.related, alt: "Related reading block: news icon, orange link accents." },
  { id: "best", name: "Editor's picks", role: "This week’s picks", asset: UF_ASSETS.modular.best, alt: "Curated reading block: trophy icon, branded link styling." },
  { id: "students", name: "For students", role: "Juniors + seniors", asset: UF_ASSETS.modular.students, alt: "Students block: juniors + seniors segmented link lists." },
  { id: "guides", name: "Guides", role: "Downloadable cards", asset: UF_ASSETS.modular.guides, alt: "Guide cards section linking to downloadable resources." },
  { id: "closer", name: "Footer", role: "Subscribe and credits", asset: UF_ASSETS.modular.closer, alt: "Footer block: subscribe CTA, social links, and The New School credit." },
] as const;

const blockMap = new Map(COMPOSER_BLOCKS.map((block) => [block.id, block]));
const EXAMPLES = {
  weekly: { label: "Weekly issue", sections: ["reading", "students", "guides"] },
  recap: { label: "ICYMI", sections: ["best"] },
} as const;
type Edition = keyof typeof EXAMPLES;
type ComposerRow = { key: string; id: ComposerBlockId };

function seedRows(edition: Edition): ComposerRow[] {
  return EXAMPLES[edition].sections.map((id) => ({ key: `${edition}-${id}`, id }));
}

export function NewsletterComposer() {
  const [edition, setEdition] = useState<Edition>("weekly");
  const weekly = useState(() => seedRows("weekly"));
  const recap = useState(() => seedRows("recap"));
  const [rows, setRows] = edition === "weekly" ? weekly : recap;
  const nextKey = useRef(0);
  const preview = useRef<HTMLDialogElement>(null);
  const previewButton = useRef<HTMLButtonElement>(null);
  const [notice, setNotice] = useState<{ message: string; added?: ComposerRow; above?: boolean }>({ message: "" });
  const confirmation = useRef<HTMLDivElement>(null);
  const addedRow = useRef<HTMLLIElement>(null);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const composer = useRef<HTMLDivElement>(null);
  const nextFocus = useRef<{ key: string; action: "up" | "down" | "remove" } | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const pinnedTopBlock = blockMap.get(PINNED_TOP)!;
  const pinnedBottomBlock = blockMap.get(PINNED_BOTTOM)!;
  const totalBlockCount = rows.length + 2;

  function announce(message: string, added?: ComposerRow) {
    setNotice({ message, added });
  }

  // If the buttons are at the viewport edge, use the existing instruction
  // space above them. Measure only on add, never chase the reader on scroll.
  useLayoutEffect(() => {
    const box = confirmation.current?.getBoundingClientRect();
    if (box && box.bottom > window.innerHeight) {
      setNotice(current => ({ ...current, above: true }));
    }
  }, [notice.added]);

  function viewAddedSection() {
    addedRow.current?.focus({ preventScroll: true });
    addedRow.current?.scrollIntoView?.({
      block: "center",
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  function addBlock(block: ComposerBlock) {
    const row = { key: `${block.id}-${nextKey.current++}`, id: block.id };
    setRows([...rows, row]);
    announce(`Added ${block.name} before the footer. ${totalBlockCount + 1} sections total.`, row);
  }

  function removeRow(key: string, name: string) {
    const index = rows.findIndex((row) => row.key === key);
    const neighbor = rows[index + 1] ?? rows[index - 1];
    nextFocus.current = { key: neighbor?.key ?? "shelf", action: "remove" };
    announce(`Removed ${name}. ${totalBlockCount - 1} sections remain.`);
    setRows(rows.filter((row) => row.key !== key));
  }

  useEffect(() => {
    const request = nextFocus.current;
    if (!request) return;
    nextFocus.current = null;
    const selector = request.key === "shelf"
      ? "[data-uf-shelf-control]"
      : `[data-uf-row-key="${CSS.escape(request.key)}"] [data-action="${request.action}"]`;
    const target = composer.current?.querySelector<HTMLButtonElement>(selector);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "nearest", behavior: "instant" });
  }, [rows]);

  function moveRow(index: number, delta: -1 | 1, name: string, keyboard: boolean) {
    const destination = index + delta;
    if (destination < 0 || destination >= rows.length) return;
    const direction = delta === -1 ? "up" : "down";
    const copy = [...rows];
    const [moved] = copy.splice(index, 1);
    copy.splice(destination, 0, moved);
    // At the ends the original arrow becomes disabled. Keep the same row active.
    if (keyboard) {
      const action = destination === 0 ? "down" : destination === rows.length - 1 ? "up" : direction;
      nextFocus.current = { key: moved.key, action };
    }
    announce(`Moved ${name} ${direction}. Position ${destination + 2} of ${totalBlockCount}.`);
    setRows(copy);
  }

  function selectExample(next: Edition) {
    const count = next === "weekly" ? weekly[0].length : recap[0].length;
    setEdition(next);
    announce(`${EXAMPLES[next].label}. ${count + 2} sections total.`);
  }

  function reset() {
    setRows(seedRows(edition));
    announce(`Reset ${EXAMPLES[edition].label} to ${EXAMPLES[edition].sections.length + 2} sections.`);
  }

  const onDragStart = (key: string) => (e: React.DragEvent<HTMLDivElement>) => {
    setDragKey(key);
    e.dataTransfer.effectAllowed = "move";
    // Firefox requires setData for drag to fire.
    e.dataTransfer.setData("text/plain", key);
  };

  const onDragOver = (key: string) => (e: React.DragEvent<HTMLDivElement>) => {
    if (!dragKey || dragKey === key) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverKey !== key) setDragOverKey(key);
  };

  const onDragLeave = (key: string) => () => {
    if (dragOverKey === key) setDragOverKey(null);
  };

  const onDrop = (targetKey: string) => (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!dragKey || dragKey === targetKey) {
      setDragKey(null);
      setDragOverKey(null);
      return;
    }
    const draggedRow = rows.find((row) => row.key === dragKey);
    const targetIndex = rows.findIndex((row) => row.key === targetKey);
    const draggedBlock = draggedRow ? blockMap.get(draggedRow.id) : undefined;
    if (draggedBlock && targetIndex >= 0) {
      announce(
        `Moved ${draggedBlock.name}. Position ${targetIndex + 2} of ${totalBlockCount}.`,
      );
    }
    setRows((prev) => {
      const from = prev.findIndex((r) => r.key === dragKey);
      const to = prev.findIndex((r) => r.key === targetKey);
      if (from < 0 || to < 0) return prev;
      const copy = [...prev];
      const [taken] = copy.splice(from, 1);
      copy.splice(to, 0, taken);
      return copy;
    });
    setDragKey(null);
    setDragOverKey(null);
  };

  const onDragEnd = () => {
    setDragKey(null);
    setDragOverKey(null);
  };

  const feedback = notice.added && (
    <div className="uf-composer-added" ref={confirmation}>
      <span aria-hidden="true">
        <strong>{blockMap.get(notice.added.id)?.name}</strong> added above the footer.
      </span>
      <button type="button" onClick={viewAddedSection}>
        View section <CommandIcon name="down" size={12} />
      </button>
    </div>
  );

  return (
    <div
      id="uf-composer"
      data-reader-fragment
      ref={composer}
      className="uf-composer uf-composer-demo project-proof-target"
      tabIndex={-1}
      role="region"
      aria-label="Interactive newsletter composer"
    >
      <header className="uf-composer-toolbar">
        <div className="uf-composer-toolbar-title">
          <p className="uf-composer-eyebrow">Portfolio demo</p>
          <h3 className="uf-composer-intro-title">Build a newsletter</h3>
          <div className="uf-composer-instructions">
            <p className="uf-composer-help">
              Kim reused the weekly template for “In case you missed it” recaps.
              Add or rearrange sections, then preview the email.
            </p>
            {notice.above && feedback}
          </div>
        </div>
        <div className="uf-composer-toolbar-actions" role="group" aria-label="Example issues">
          {(Object.keys(EXAMPLES) as Edition[]).map((key) => (
            <button
              key={key}
              type="button"
              className="uf-chip uf-composer-btn reader-control"
              aria-pressed={edition === key}
              onClick={() => selectExample(key)}
            >
              {EXAMPLES[key].label}
            </button>
          ))}
          <button type="button" className="uf-composer-btn reader-control" onClick={reset}>
            Reset
          </button>
        </div>
      </header>

      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {notice.message}
      </span>

      <div className="uf-composer-layout">
        <section className="uf-composer-shelf" aria-label="Available blocks">
          <h4 className="uf-composer-heading">Add a section</h4>
          <ul className="uf-composer-shelf-list" role="list">
            {COMPOSER_BLOCKS.filter((b) => SWAPPABLE_IDS.includes(b.id)).map((b) => {
              const usedCount = rows.filter((r) => r.id === b.id).length;
              return (
                <li key={b.id} className="uf-composer-shelf-item">
                  <button
                    type="button"
                    className="uf-composer-shelf-btn reader-control"
                    data-uf-shelf-control
                    onClick={() => addBlock(b)}
                    aria-label={`Add ${b.name} block. ${usedCount > 0 ? `In issue: ${usedCount}.` : ""}`}
                  >
                    <span className="uf-composer-shelf-thumb" aria-hidden="true">
                      <Image
                        src={b.asset.src}
                        alt=""
                        width={120}
                        height={Math.round((120 * b.asset.height) / b.asset.width)}
                        sizes="120px"
                      />
                    </span>
                    <span className="uf-composer-shelf-meta">
                      <span className="uf-composer-shelf-name">
                        {b.name}
                        {usedCount > 0 && <span className="uf-composer-used"> ×{usedCount}</span>}
                      </span>
                      <span className="uf-composer-shelf-role">{b.role}</span>
                    </span>
                    <span className="uf-composer-shelf-add" aria-hidden="true">
                      <CommandIcon name="add" size={12} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {!notice.above && feedback}
        </section>

        <section className="uf-composer-preview" aria-label="Assembled send">
          <div className="uf-composer-preview-head">
            <h4 className="uf-composer-heading">
              Your issue <span className="uf-composer-count">({totalBlockCount})</span>
            </h4>
            <button
              type="button"
              ref={previewButton}
              className="uf-composer-btn reader-control"
              aria-haspopup="dialog"
              onClick={() => {
                preview.current?.showModal();
                preview.current?.scrollTo(0, 0);
              }}
            >
              Preview email
            </button>
          </div>

          <div className="uf-composer-canvas">
            <div className="uf-composer-pinned" aria-label={`${pinnedTopBlock.name} (locked)`}>
              <div className="uf-composer-pinned-body">
                <span className="uf-composer-pinned-lock" aria-hidden="true">
                  <CommandIcon name="locked" />
                </span>
                <span className="uf-composer-pinned-thumb">
                  <Image
                    src={pinnedTopBlock.asset.src}
                    alt={pinnedTopBlock.alt}
                    width={160}
                    height={Math.round((160 * pinnedTopBlock.asset.height) / pinnedTopBlock.asset.width)}
                    sizes="160px"
                  />
                </span>
                <span className="uf-composer-item-meta">
                  <span className="uf-composer-item-name">{pinnedTopBlock.name}</span>
                  <span className="uf-composer-item-role">{pinnedTopBlock.role}</span>
                </span>
                <span className="uf-composer-pinned-badge">Locked</span>
              </div>
            </div>

            <ol
              className="uf-composer-middle"
              role="list"
              aria-label="Swappable newsletter blocks"
            >
              {rows.length === 0 ? (
                <li className="uf-composer-empty">
                  <p>Add a section to start your issue.</p>
                </li>
              ) : (
                rows.map((row, index) => {
                  const block = blockMap.get(row.id);
                  if (!block) return null;
                  const isDragging = dragKey === row.key;
                  const isDragOver = dragOverKey === row.key;
                  const isEntering = notice.added?.key === row.key;
                  return (
                    <li
                      key={row.key}
                      ref={isEntering ? addedRow : null}
                      tabIndex={isEntering ? -1 : undefined}
                      data-uf-row-key={row.key}
                      className={`uf-composer-item${isDragging ? " uf-composer-item--dragging" : ""}${isDragOver ? " uf-composer-item--dragover" : ""}${isEntering && !reducedMotion ? " uf-composer-item--enter" : ""}`}
                    >
                      <div
                        className="uf-composer-item-body"
                        draggable
                        onDragStart={onDragStart(row.key)}
                        onDragOver={onDragOver(row.key)}
                        onDragLeave={onDragLeave(row.key)}
                        onDrop={onDrop(row.key)}
                        onDragEnd={onDragEnd}
                      >
                        <span className="uf-composer-item-handle" aria-hidden="true" title="Drag to reorder">
                          <CommandIcon name="reorder" />
                        </span>
                        <span className="uf-composer-item-thumb">
                          <Image
                            src={block.asset.src}
                            alt={block.alt}
                            width={160}
                            height={Math.round((160 * block.asset.height) / block.asset.width)}
                            sizes="160px"
                          />
                        </span>
                        <span className="uf-composer-item-meta">
                          <span className="uf-composer-item-name">{block.name}</span>
                          <span className="uf-composer-item-role">{block.role}</span>
                          <span className="uf-composer-item-position">Position {index + 2} of {totalBlockCount}</span>
                        </span>
                        <span className="uf-composer-item-controls" role="group" aria-label={`Reorder ${block.name}`}>
                          <button
                            type="button"
                            className="uf-composer-mini reader-control"
                            data-action="up"
                            onClick={(event) => moveRow(index, -1, block.name, event.detail === 0)}
                            disabled={index === 0}
                            aria-label={`Move ${block.name} up`}
                          >
                            <CommandIcon name="up" />
                          </button>
                          <button
                            type="button"
                            className="uf-composer-mini reader-control"
                            data-action="down"
                            onClick={(event) => moveRow(index, 1, block.name, event.detail === 0)}
                            disabled={index === rows.length - 1}
                            aria-label={`Move ${block.name} down`}
                          >
                            <CommandIcon name="down" />
                          </button>
                          <button
                            type="button"
                            className="uf-composer-mini uf-composer-mini--remove reader-control"
                            data-action="remove"
                            onClick={() => removeRow(row.key, block.name)}
                            aria-label={`Remove ${block.name}`}
                          >
                            <CommandIcon name="close" />
                          </button>
                        </span>
                      </div>
                    </li>
                  );
                })
              )}
            </ol>

            <div className="uf-composer-pinned" aria-label={`${pinnedBottomBlock.name} (locked)`}>
              <div className="uf-composer-pinned-body">
                <span className="uf-composer-pinned-lock" aria-hidden="true">
                  <CommandIcon name="locked" />
                </span>
                <span className="uf-composer-pinned-thumb">
                  <Image
                    src={pinnedBottomBlock.asset.src}
                    alt={pinnedBottomBlock.alt}
                    width={160}
                    height={Math.round((160 * pinnedBottomBlock.asset.height) / pinnedBottomBlock.asset.width)}
                    sizes="160px"
                  />
                </span>
                <span className="uf-composer-item-meta">
                  <span className="uf-composer-item-name">{pinnedBottomBlock.name}</span>
                  <span className="uf-composer-item-role">{pinnedBottomBlock.role}</span>
                </span>
                <span className="uf-composer-pinned-badge">Locked</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <dialog
        ref={preview}
        className="uf-email-preview"
        aria-label="Sample email preview"
        onClose={() => previewButton.current?.focus({ preventScroll: true })}
      >
        <header>
          <strong>{EXAMPLES[edition].label} · Preview</strong>
          <button type="button" className="uf-composer-btn reader-control" onClick={() => preview.current?.close()}>
            Close
          </button>
        </header>
        {[{ key: "header", id: PINNED_TOP }, ...rows, { key: "footer", id: PINNED_BOTTOM }].map(({ key, id }) => {
          const block = blockMap.get(id)!;
          return (
            <Image
              key={key}
              src={block.asset.src}
              width={block.asset.width}
              height={block.asset.height}
              alt={block.alt}
              sizes="(max-width: 640px) 96vw, 600px"
              loading="lazy"
            />
          );
        })}
      </dialog>
    </div>
  );
}

type TemplateVariant = "weekly" | "event";

type TemplateMeta = {
  label: string;
  asset: UfAsset | UfTiledAsset;
  alt: string;
  descriptor: string;
  note: string;
  scrollable: boolean;
};

const TEMPLATE_VARIANTS: Record<TemplateVariant, TemplateMeta> = {
  weekly: {
    label: "Weekly",
    asset: UF_ASSETS.templateWeekly,
    alt: "Full weekly newsletter. Modular kit with emoji section headers and color theme variants.",
    descriptor: "The weekly newsletter has room for several stories, guides, and a Q&A.",
    note: "Scroll inside the frame to read the full send.",
    scrollable: true,
  },
  event: {
    label: "Event",
    asset: UF_ASSETS.templateEvent,
    alt: "Event-specific newsletter with fewer blocks for invites and recaps.",
    descriptor: "The event email uses the same layout for a single invitation and a sign-up button.",
    note: "",
    scrollable: false,
  },
};

export function TemplateSwitcher() {
  const [variant, setVariant] = useState<TemplateVariant>("weekly");
  const reducedMotion = usePrefersReducedMotion();
  const active = TEMPLATE_VARIANTS[variant];

  return (
    <div className="uf-switcher" aria-label="Newsletter template variants">
      <div className="uf-chip-row" role="group" aria-label="Choose template variant">
        {(Object.keys(TEMPLATE_VARIANTS) as TemplateVariant[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`uf-chip reader-control${variant === key ? " uf-chip--active" : ""}`}
            aria-pressed={variant === key}
            onClick={() => setVariant(key)}
          >
            {TEMPLATE_VARIANTS[key].label}
          </button>
        ))}
      </div>
      <div
        className={`uf-switcher-preview${reducedMotion ? " uf-switcher-preview--static" : ""}${active.scrollable ? " uf-switcher-preview--scroll" : ""}`}
        key={variant}
        role={active.scrollable ? "region" : undefined}
        tabIndex={active.scrollable ? 0 : undefined}
        aria-label={
          active.scrollable
            ? `Scrollable ${active.label} newsletter template`
            : undefined
        }
      >
        <CaptureImage
          asset={active.asset}
          alt={active.alt}
          sizes="(max-width: 700px) 88vw, (max-width: 1200px) 56vw, 670px"
        />
      </div>
      <p className="uf-switcher-descriptor">{active.descriptor}</p>
      {active.note ? <p className="uf-switcher-note">{active.note}</p> : null}
      <OriginalCapture asset={active.asset} label={active.label} alt={active.alt} />
    </div>
  );
}

type LockSwapFocus = "both" | "swappable" | "locked";

// Guides use the original 2400 × 3820 artwork at quarter scale. The outlines
// leave room for descenders and the last link in each list.
const LOCK_SWAP_SWAPPABLE = [
  { x: 26, y: 95, w: 544, h: 111 }, // Headline and megaphone
  { x: 26, y: 213, w: 527, h: 135 }, // Juniors
  { x: 256, y: 355, w: 318, h: 188 }, // Juniors’ links
  { x: 26, y: 550, w: 466, h: 133 }, // Seniors
  { x: 256, y: 690, w: 318, h: 153 }, // Seniors’ links
];

const LAYER_DESCRIPTIONS = {
  both: "Students block with editable content outlined and fixed waves and spacing marked.",
  swappable: "Students block with the headline, icon, text, and links outlined.",
  locked: "Students block with the wave dividers and the space before each list of links highlighted.",
};

export function LockedSwappableView() {
  const [focus, setFocus] = useState<LockSwapFocus>("both");
  const base = UF_ASSETS.lockedSwappableBase;
  const overlay = (
    <span className="uf-annotations" data-focus={focus} aria-hidden="true">
      <svg
        className="uf-lock-overlay"
        viewBox="0 0 600 955"
        preserveAspectRatio="none"
        fill="none"
        strokeWidth={3}
      >
        <g className="uf-fixed-guides" stroke="var(--uf-fixed)">
          {/* Trace the waves, leaving room above the headline outline. */}
          <path
            d="M0 5 C195 5 213 88 350 88 C432 88 520 56 600 30
               M2 857 C2 910 135 952 300 952 S598 910 598 857"
            strokeDasharray="10 7"
          />
          {/* Mark the gaps before the two lists without assigning a pixel value. */}
          {[341, 676].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              {focus === "locked" && (
                <rect
                  x={40}
                  width={520}
                  height={22}
                  fill="var(--uf-fixed)"
                  fillOpacity={0.15}
                  stroke="none"
                />
              )}
              <path d="M578 0 H594 M586 0 V22 M578 22 H594" />
            </g>
          ))}
        </g>
        <g className="uf-editable-guides" stroke="var(--uf-editable)">
          {LOCK_SWAP_SWAPPABLE.map(({ x, y, w, h }) => (
            <rect key={y} x={x} y={y} width={w} height={h} rx={8} />
          ))}
        </g>
      </svg>
      <span className="uf-annotation-tag uf-fixed-guides">Locked</span>
      <span className="uf-annotation-tag uf-editable-guides">Swappable</span>
    </span>
  );

  return (
    <section className="uf-lock-toggle" aria-labelledby="uf-student-title">
      <h3 id="uf-student-title">The student section</h3>
      <div className="uf-segment-row" role="group" aria-label="Annotation focus">
        {(["both", "swappable", "locked"] as const).map((value) => (
          <button
            key={value}
            type="button"
            className={`uf-segment${focus === value ? " uf-segment--active" : ""}`}
            aria-pressed={focus === value}
            onClick={() => setFocus(value)}
          >
            {value === "both" ? "Both" : value === "swappable" ? "Swappable" : "Locked"}
          </button>
        ))}
      </div>
      <span className="sr-only" aria-live="polite">
        {LAYER_DESCRIPTIONS[focus]}
      </span>

      <ul className="uf-lock-legend" role="list">
        <li>
          <span className="uf-lock-key uf-lock-key--swap" aria-hidden="true" />
          <span><strong>Swappable</strong>Headline, icon, text, and links</span>
        </li>
        <li>
          <span className="uf-lock-key uf-lock-key--lock" aria-hidden="true" />
          <span><strong>Locked</strong>Wave dividers and the space before each list of links</span>
        </li>
      </ul>

      <div className="uf-lock-stage">
        <ExpandableImage
          src={base.src}
          alt={LAYER_DESCRIPTIONS[focus]}
          overlay={overlay}
          width={base.width}
          height={base.height}
          sizes="(max-width: 700px) 88vw, (max-width: 1200px) 56vw, 670px"
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      </div>

      <p className="uf-lock-rationale">
        I wanted the section to look familiar from week to week. Once I’d set
        up the layout, Kim could swap in new stories herself.
      </p>
    </section>
  );
}

// Source pixel rectangles keep the same divider in view inline and on enlargement.
// Both full originals remain available with Fit.
const FOOTER_EXAMPLES = [
  {
    label: "Figma",
    title: "Figma footer with a wave",
    caption: "A wave separates the signup link from the footer.",
    alt: "The signup prompt sits above a wave that forms the top of the orange footer.",
    asset: UF_ASSETS.modular.closer,
    crop: [0, 114, 2400, 1420],
  },
  {
    label: "Mailchimp",
    title: "Mailchimp footer with dots",
    caption: "Dots separate Kim’s contact info from the footer.",
    alt: "In the counselor invitation, a row of turquoise dots runs across the orange footer below Kim’s photo.",
    asset: UF_ASSETS.templateEvent,
    crop: [435, 2199, 1318, 780],
  },
] as const;

export function FigmaMailchimpPair() {
  const { openLightbox } = useLightbox();

  return (
    <div className="uf-proof-bench">
      <div className="uf-figma-pair">
        {FOOTER_EXAMPLES.map(({ label, title, caption, alt, asset, crop }) => {
          const [x, y, w, h] = crop;
          const { src, width, height } = asset;
          return (
            <figure className="uf-figma-figure" key={label}>
              <figcaption>
                <strong>{label}</strong>
                <span>{caption}</span>
              </figcaption>
              <div className="uf-figma-image-frame" style={{ aspectRatio: `${w} / ${h}` }}>
                <button
                  type="button"
                  className="expandable-trigger"
                  aria-label={`Enlarge ${label} footer. ${alt}`}
                  onClick={(event) => {
                    event.currentTarget.focus({ preventScroll: true });
                    openLightbox(src, title, width, height, {
                      unoptimized: true,
                      initialCrop: [x / width, y / height, w / width, h / height],
                    });
                  }}
                >
                  <Image
                    src={src}
                    alt={alt}
                    width={width}
                    height={height}
                    unoptimized
                    style={{
                      width: `${100 * width / w}%`,
                      left: `${-100 * x / w}%`,
                      top: `${-100 * y / h}%`,
                    }}
                  />
                </button>
              </div>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
