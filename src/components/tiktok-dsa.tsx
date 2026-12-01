"use client";

import Image from "next/image";
import { ArtworkCrop, type CropBounds } from "@/components/artwork-crop";
import { ExpandableImage } from "@/components/expandable-image";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import {
  TIKTOK_TEMPLATES,
  type TikTokTemplate,
  type TikTokTemplateRegion,
} from "@/lib/tiktok-data";

const TEMPLATE_REGIONS = [
  { key: "title", label: "Title" },
  { key: "catalog", label: "Catalog slot" },
  { key: "supporting", label: "Supporting graphics" },
] as const;

type TemplateRegion = TikTokTemplateRegion;
type TemplateKey = TikTokTemplate["key"];

export function TikTokTemplateSystem() {
  const [art, setArt] = useState<{
    requested: TemplateKey;
    displayed: TemplateKey;
    resolved: TemplateKey[];
    failed: TemplateKey[];
  }>({ requested: TIKTOK_TEMPLATES[0].key, displayed: TIKTOK_TEMPLATES[0].key, resolved: [], failed: [] });

  const stage = useRef<HTMLDivElement>(null);
  const previousArtwork = useRef(art.displayed);

  useLayoutEffect(() => {
    const frame = stage.current;
    if (!frame || previousArtwork.current === art.displayed) return;
    const previous = previousArtwork.current;
    previousArtwork.current = art.displayed;
    const layers = Array.from(frame.querySelectorAll<HTMLImageElement>(":scope > img"));
    const styles = getComputedStyle(frame);
    const cssTime = styles.getPropertyValue("--tt-art-handoff").trim();
    // CSS may serialize in seconds. Web Animations expects milliseconds.
    const duration = parseFloat(cssTime) * (cssTime.endsWith("ms") ? 1 : 1000);
    if (!duration || !frame.animate) return;

    // A third choice can interrupt two half-visible sheets. Sample the whole
    // mix before retargeting so their opacities still add up to one each frame.
    const handoff = layers.map(layer => {
      const running = layer.getAnimations();
      const from = running.length ? Number(getComputedStyle(layer).opacity) : Number(layer.dataset.art === previous);
      return { layer, running, from, to: Number(layer.dataset.art === art.displayed) };
    });
    const easing = styles.getPropertyValue("--ease-project-enter").trim();
    for (const { layer, running, from, to } of handoff) {
      running.forEach(animation => animation.cancel());
      if (from !== to) layer.animate([{ opacity: from }, { opacity: to }], { duration, easing });
    }
  }, [art.displayed]);

  function chooseTemplate(key: TemplateKey) {
    setArt(current => current.requested === key ? current : {
      ...current,
      requested: key,
      displayed: current.resolved.includes(key) ? key : current.displayed,
    });
  }

  function finishLoading(key: TemplateKey, failed = false) {
    setArt(current => {
      if (current.resolved.includes(key) && current.failed.includes(key) === failed) return current;
      return {
        ...current,
        resolved: current.resolved.includes(key) ? current.resolved : [...current.resolved, key],
        failed: failed ? [...current.failed, key] : current.failed.filter(item => item !== key),
        displayed: current.requested === key ? key : current.displayed,
      };
    });
  }
  const [selectedRegion, setSelectedRegion] =
    useState<TemplateRegion>("catalog");
  const selected: TikTokTemplate =
    TIKTOK_TEMPLATES.find((template) => template.key === art.requested) ??
    TIKTOK_TEMPLATES[0];
  const availableRegions = TEMPLATE_REGIONS.filter(
    ({ key }) =>
      selected.regionOverlays[key] ||
      selected.componentAssets.some((asset) => asset.region === key),
  );
  const activeRegion = availableRegions.some(({ key }) => key === selectedRegion)
    ? selectedRegion
    : "catalog";
  const region =
    TEMPLATE_REGIONS.find((item) => item.key === activeRegion) ??
    TEMPLATE_REGIONS[1];
  const regionOverlay = selected.regionOverlays[activeRegion];
  const originalRegionAssets = selected.componentAssets.filter(
    (asset) => asset.region === activeRegion,
  );

  const detailBounds: CropBounds | undefined = regionOverlay && [
    Math.max(0, regionOverlay.left / 100 - .026), Math.max(0, regionOverlay.top / 100 - .026),
    Math.min(1 - Math.max(0, regionOverlay.left / 100 - .026), regionOverlay.width / 100 + .052),
    Math.min(1 - Math.max(0, regionOverlay.top / 100 - .026), regionOverlay.height / 100 + .052),
  ];
  return (
    <section id="tt-template-inspector" className="tt-template-system project-proof-target" aria-label="TikTok template system" tabIndex={-1}>
      <div
        className="tt-template-contact-sheet"
        role="group"
        aria-label="Choose a template"
      >
        {TIKTOK_TEMPLATES.map((template) => (
          <button
            key={template.key}
            type="button"
            className={`tt-template-choice reader-control${
              selected.key === template.key ? " tt-template-choice--selected" : ""
            }`}
            aria-label={`View ${template.name} template${
              template.launchLibraryStatus === "confirmed"
                ? ", confirmed in the launch library"
                : ""
            }`}
            aria-pressed={selected.key === template.key}
            onClick={() => chooseTemplate(template.key)}
          >
            <span className="tt-template-choice-image" aria-hidden="true">
              <Image
                src={template.fullTemplate}
                alt=""
                width={1080}
                height={1920}
                sizes="(max-width: 720px) 9rem, 20rem"
                loading="lazy"
                fetchPriority="low"
              />
            </span>
            <span className="tt-template-choice-meta">
              <span>{template.name}</span>
              {template.launchLibraryStatus === "confirmed" ? (
                <span className="tt-template-shipped">Launch library</span>
              ) : null}
            </span>
          </button>
        ))}
      </div>

      <figure
        className="tt-template-selected"
        data-template={selected.key}
        aria-label={`Selected template: ${selected.name}`}
      >
        <div className="tt-template-proof">
          {availableRegions.length > 1 ? (
            <div className="tt-template-regions" role="group" aria-label="Inspect template parts">
              {availableRegions.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="reader-control"
                  aria-pressed={activeRegion === item.key}
                  onClick={() => setSelectedRegion(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="tt-template-region-heading">{region.label}</div>
          )}
          <div ref={stage} className="tt-template-selected-image" aria-busy={art.requested !== art.displayed}>
            {TIKTOK_TEMPLATES.map(template => {
              const requested = template.key === art.requested;
              const displayed = template.key === art.displayed;
              if (!requested && !displayed && !art.resolved.includes(template.key)) return null;
              return (
                <Image
                  key={template.key}
                  src={template.fullTemplate}
                  alt={requested ? template.name + " static Dynamic Showcase Ad template" : ""}
                  aria-hidden={!requested || art.failed.includes(template.key)}
                  data-art={template.key}
                  data-displayed={displayed}
                  width={1080}
                  height={1920}
                  sizes="(max-width: 720px) clamp(10rem, 25svh, 17rem), 22.5rem"
                  loading="lazy"
                  onLoad={() => finishLoading(template.key)}
                  onError={() => finishLoading(template.key, true)}
                />
              );
            })}
            {art.failed.includes(selected.key) ? (
              <div className="tt-template-unavailable">
                <p>The {selected.name} preview couldn’t load.</p>
                <a href={selected.fullTemplateSource}>Open original artwork</a>
              </div>
            ) : regionOverlay ? (
              <span
                className="tt-template-region-overlay"
                data-template-region={`${selected.key}-${activeRegion}`}
                style={{
                  left: `${regionOverlay.left}%`,
                  top: `${regionOverlay.top}%`,
                  width: `${regionOverlay.width}%`,
                  height: `${regionOverlay.height}%`,
                }}
                aria-hidden="true"
              />
            ) : null}
          </div>
        </div>
        <figcaption className="tt-template-selected-caption">
          <div>
            <strong>{selected.name}</strong>
            <span>{selected.iterationNote}</span>
          </div>
          <div className="tt-template-region-copy" aria-live="polite">
            {detailBounds && originalRegionAssets.length === 0 && <div className="tt-register-detail">
              <ArtworkCrop src={selected.fullTemplate} width={1080} height={1920} bounds={detailBounds} sizes="(max-width: 700px) 100vw, 950px" />
            </div>}
            <p>{selected.regionNotes[activeRegion]}</p>
            {originalRegionAssets.length > 0 ? (
              <div className="tt-template-original-assets">
                {originalRegionAssets.map((asset) => (
                  <figure
                    key={asset.src}
                    className={asset.detail ? "tt-template-asset-detail" : undefined}
                  >
                    {asset.detail ? (
                      <ExpandableImage src={asset.src} {...asset.detail} />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={asset.src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                      />
                    )}
                    <figcaption>{asset.label}</figcaption>
                  </figure>
                ))}
              </div>
            ) : null}
          </div>
        </figcaption>
      </figure>
    </section>
  );
}

/* ──────────────────────────────────────────
   Animated TikTok logo
   Cyan/magenta channel separation drift.
   prefers-reduced-motion: static glyph.
   ────────────────────────────────────────── */

const TIKTOK_PATH =
  "M22.5 6.8c-1.6-0.9-2.6-2.5-2.9-4.3h-3.7v15.1c0 1.9-1.6 3.5-3.5 3.5s-3.5-1.6-3.5-3.5 1.6-3.5 3.5-3.5c0.4 0 0.7 0.1 1 0.2v-3.8c-0.3-0.04-0.7-0.06-1-0.06-4 0-7.2 3.2-7.2 7.2s3.2 7.2 7.2 7.2 7.2-3.2 7.2-7.2v-7.7c1.4 1 3.2 1.6 5.1 1.6v-3.7c-0.9 0-1.8-0.3-2.2-0.6z";

export function TikTokLogo() {
  return (
    <span className="tt-logo" aria-hidden="true">
      <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
        <g className="tt-logo-cyan">
          <path d={TIKTOK_PATH} />
        </g>
        <g className="tt-logo-magenta">
          <path d={TIKTOK_PATH} />
        </g>
        <g className="tt-logo-ink">
          <path d={TIKTOK_PATH} />
        </g>
      </svg>
    </span>
  );
}

/* ──────────────────────────────────────────
   Cover metaball field
   Rebuilds the gradient cover art as living blobs: each drifts
   and scales on its own loop, merging organically via an SVG goo
   filter. Palette echoes the source PSD. Reduced-motion: the
   blobs hold their base positions (still a full composition).
   ────────────────────────────────────────── */

// Real blobs extracted from the source PSD (visible Layers 27 + 29) by
// connected-component split, so each is the designer's actual crisp art.
// x/y = top-left %, w = width % of the 16:9 art canvas; a = float variant,
// d = loop seconds. Ordered largest-first (paint order = back to front).
const COVER_BLOBS = [
  { f: "b08", x: 42.44, y: 41.15, w: 15.56, a: 1, d: 16 },
  { f: "b14", x: 38.35, y: 34.81, w: 10.52, a: 2, d: 13 },
  { f: "b15", x: 45.81, y: 35.48, w: 9.25, a: 3, d: 18 },
  { f: "b13", x: 49.62, y: 17.74, w: 9.54, a: 4, d: 20 },
  { f: "b05", x: 37.29, y: 37.0, w: 4.9, a: 5, d: 12 },
  { f: "b02", x: 54.52, y: 17.85, w: 5.15, a: 6, d: 15 },
  { f: "b03", x: 48.81, y: 20.22, w: 2.15, a: 2, d: 11 },
  { f: "b04", x: 42.31, y: 32.11, w: 5.08, a: 1, d: 14 },
  { f: "b00", x: 41.77, y: 6.74, w: 3.54, a: 3, d: 10 },
  { f: "b10", x: 69.65, y: 65.0, w: 2.94, a: 4, d: 13 },
  { f: "b06", x: 47.04, y: 37.22, w: 1.71, a: 5, d: 9 },
  { f: "b12", x: 52.0, y: 85.93, w: 1.96, a: 6, d: 12 },
  { f: "b07", x: 29.52, y: 37.67, w: 1.83, a: 1, d: 11 },
  { f: "b01", x: 68.92, y: 15.67, w: 1.71, a: 2, d: 10 },
  { f: "b11", x: 32.21, y: 71.52, w: 1.35, a: 3, d: 13 },
  { f: "b09", x: 63.08, y: 48.56, w: 0.79, a: 4, d: 9 },
] as const;

const subscribeToStaticCapability = () => () => {};

export function TikTokCoverBlobs(
  { deferUntilVisible = true }: { deferUntilVisible?: boolean } = {},
) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const successfullyLoadedLayers = useRef(new Set<string>());
  const [hasLoaded, setHasLoaded] = useState(!deferUntilVisible);
  const [hasPaintedComposition, setHasPaintedComposition] = useState(false);
  const [isInViewport, setIsInViewport] = useState(!deferUntilVisible);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);
  const shouldLoadStaticFallback = useSyncExternalStore(
    subscribeToStaticCapability,
    () => typeof window.IntersectionObserver !== "function",
    () => false,
  );

  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    if (!deferUntilVisible) return;

    if (typeof window.IntersectionObserver !== "function") return;

    let preloadObserver: IntersectionObserver | undefined;
    let activeObserver: IntersectionObserver | undefined;
    let fallbackTimer: number | undefined;

    const disconnectObservers = () => {
      try {
        preloadObserver?.disconnect();
      } catch {
        // A broken observer must not block the static composition fallback.
      }
      try {
        activeObserver?.disconnect();
      } catch {
        // A broken observer must not block the static composition fallback.
      }
    };

    try {
      preloadObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setHasLoaded(true);
        },
        { rootMargin: "600px 0px" },
      );
      activeObserver = new IntersectionObserver(
        ([entry]) => setIsInViewport(entry.isIntersecting),
        { rootMargin: "0px" },
      );

      preloadObserver.observe(field);
      activeObserver.observe(field);
    } catch {
      disconnectObservers();
      fallbackTimer = window.setTimeout(() => {
        setHasLoaded(true);
        setIsInViewport(false);
      }, 0);
    }

    return () => {
      disconnectObservers();
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
  }, [deferUntilVisible]);

  useEffect(() => {
    const updateVisibility = () => {
      setIsDocumentVisible(document.visibilityState !== "hidden");
    };
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  const markLayerLoaded = (layer: string) => {
    successfullyLoadedLayers.current.add(layer);
    if (successfullyLoadedLayers.current.size === COVER_BLOBS.length) {
      setHasPaintedComposition(true);
    }
  };

  const markLayerFailed = (layer: string) => {
    if (successfullyLoadedLayers.current.delete(layer)) {
      setHasPaintedComposition(false);
    }
  };

  const isActive = hasLoaded && isInViewport && isDocumentVisible;
  const shouldRenderLayers = hasLoaded || shouldLoadStaticFallback;

  return (
    <div
      ref={fieldRef}
      className={`tt-cover-field${isActive ? " tt-cover-field--active" : ""}`}
      aria-hidden="true"
    >
      <div className="tt-cover-cluster">
        <span
          className={`tt-cover-poster${
            hasPaintedComposition ? " tt-cover-poster--hidden" : ""
          }`}
        >
          <TikTokLogo />
        </span>
        {shouldRenderLayers ? COVER_BLOBS.map((b, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={b.f}
            src={`/projects/tiktok/cover-blobs/${b.f}.webp`}
            alt=""
            draggable={false}
            loading={deferUntilVisible ? "lazy" : "eager"}
            decoding="async"
            fetchPriority={deferUntilVisible ? "low" : "high"}
            onLoad={() => markLayerLoaded(b.f)}
            onError={() => markLayerFailed(b.f)}
            className={`tt-cblob tt-cblob--a${b.a}`}
            style={
              {
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: `${b.w}%`,
                animationDelay: `${-b.d * 0.5}s`,
                "--d": `${b.d}s`,
                "--tt-preview-delay": `${-(b.d * (0.17 + (index % 7) * 0.11)).toFixed(2)}s`,
                "--tt-preview-x": `${62 + (b.x - 50) * 0.74}%`,
                "--tt-preview-y": `${26 + (b.y - 32) * 0.74}%`,
                "--tt-preview-mobile-x": `${62 + (b.x - 50) * 0.68}%`,
                "--tt-preview-mobile-y": `${24 + (b.y - 32) * 0.7}%`,
              } as CSSProperties
            }
          />
        )) : null}
      </div>
    </div>
  );
}
