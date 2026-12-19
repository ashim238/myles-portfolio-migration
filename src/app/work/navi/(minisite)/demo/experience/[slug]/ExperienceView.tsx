"use client";

import { useSearchParams } from "next/navigation";
import { resultsLink } from "@/components/navi/demo/result-links";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Accordion, Avatar, Rating, ImpactSignal, PillRow } from "@/components/navi/ui";
import { GalleryCarousel } from "@/components/navi/demo/GalleryCarousel";
import { BookingCard } from "@/components/navi/demo/BookingCard";
import { TransitOptions } from "@/components/navi/demo/TransitOptions";
import { Reviews } from "@/components/navi/demo/Reviews";
import { Map } from "@/components/navi/demo/Map";
import { type Experience, type BookingDate } from "@/lib/navi/demo-data";
import { motionSafeScrollBehavior } from "@/lib/navi/motion";
import { slugify } from "@/lib/navi/slug";

const languageList = new Intl.ListFormat("en-US");

const SECTIONS = [
  {
    id: "learn",
    label: "Learn",
    icon: <path d="M12 6c-3-2-6-2.5-10-1v14c4-1.5 7-1 10 1 3-2 6-2.5 10-1V5c-4-1.5-7-1-10 1v14" />,
  },
  {
    id: "plan",
    label: "Plan",
    icon: <path d="m3 6.5 2 2 3.5-4M12 7h9M3 16l2 2 3.5-4M12 16.5h9" />,
  },
  {
    id: "go",
    label: "Go",
    icon: <>
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.75" />
    </>,
  },
] as const;

const sectionItems = SECTIONS.map(({ id, label, icon }) => ({
  id,
  label: (
    <>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {icon}
      </svg>
      {label}
    </>
  ),
}));

// Pure view: booking `dates` and `reviewDates` are computed from today by the
// server page and handed in, so this component never touches the clock and
// server/client renders always agree.
export function ExperienceView({
  experience: e,
  dates,
  reviewDates,
}: {
  experience: Experience;
  dates: BookingDate[];
  reviewDates: string[];
}) {
  // Highlighted section is the last one whose top has scrolled past the
  // sticky nav. A scroll handler beats IntersectionObserver here because the
  // sections are short enough that an "activation band" can sit between two
  // headings and never fire a callback.
  const params = useSearchParams();
  const [active, setActive] = useState<string>("learn");
  useEffect(() => {
    const offset = 90; // sticky nav height plus a few pixels of breathing room
    let frame: number | null = null;
    const onScroll = () => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        let current: string = SECTIONS[0].id;
        for (const s of SECTIONS) {
          const el = document.getElementById(s.id);
          if (el && el.getBoundingClientRect().top <= offset) current = s.id;
        }
        setActive((previous) => (previous === current ? previous : current));
      });
    };
    if (window.scrollY > 0) onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [e.slug]);

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: motionSafeScrollBehavior(),
      block: "start",
    });
  };

  const reviews = e.reviewsList.map((r, i) => ({
    author: r.author,
    date: reviewDates[i],
    rating: r.rating,
    quote: r.quote,
  }));

  return (
    <article className="nv-detail">
      <p className="nv-detail-back">
        <Link href={resultsLink(params, e.slug)}>← Back to results</Link>
      </p>
      <header className="nv-detail-head">
        <h1>{e.title}</h1>
        <div className="nv-detail-summary">
          <div className="nv-detail-host">
            <Avatar name={e.host.name} size="sm" decorative />
            <span>
              <span className="nv-detail-byline">Hosted by </span>
              <Link href={`/work/navi/demo/host/${e.host.slug}`} className="nv-detail-host-link">
                {e.host.name}
              </Link>
            </span>
            <Rating value={e.rating} reviews={e.reviews} />
          </div>
          <ul className="nv-detail-facts" aria-label="At a glance">
            <li>{e.duration}</li>
            <li>{e.groupSize}</li>
            <li>
              {languageList.format(
                e.limitedLanguage ? [...e.languages, `some ${e.limitedLanguage}`] : e.languages,
              )}
            </li>
          </ul>
        </div>
      </header>
      <div className="nv-detail-body">
        <div className="nv-detail-main">
          <GalleryCarousel photos={e.photos} />
          <PillRow
            ariaLabel="Sections"
            role="navigation"
            className="nv-pill-row--sticky-section-nav"
            items={sectionItems}
            activeId={active}
            onSelect={goTo}
            extraAttrs={(_, isActive) => ({
              "aria-current": isActive ? "true" : undefined,
            })}
          />

          <section id="learn" aria-labelledby="learn-heading" className="nv-detail-section">
            <h2 id="learn-heading" className="nv-detail-section-heading">About this experience</h2>
            <p className="nv-detail-prose">{e.learn}</p>
            <ImpactSignal showLabel href={`/work/navi/demo/impact#${e.impactTheme}`}>
              {e.impactStatement}
            </ImpactSignal>
            <div className="nv-included">
              <h3 className="nv-included-heading">What&apos;s included</h3>
              <ul>
                {e.included.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section id="plan" aria-labelledby="plan-heading" className="nv-detail-section">
            <h2 id="plan-heading" className="nv-detail-section-heading">Plan your visit</h2>
            <Accordion
              items={[
                { id: "bring", title: "What to bring", content: e.plan.bring },
                { id: "commitments", title: "Pre-arrival commitments", content: e.plan.commitments },
                { id: "impact", title: "Where your booking goes", content: e.plan.impactDetail },
              ]}
            />
          </section>

          <section id="go" aria-labelledby="go-heading" className="nv-detail-section">
            <h2 id="go-heading" className="nv-detail-section-heading">Meeting point</h2>
            <p>{e.go.addressLine1}<br />{e.go.addressLine2}</p>
            <p>
              <Link
                href={`/work/navi/demo/neighborhood/${slugify(e.neighborhood)}`}
                className="nv-detail-nb-link"
              >
                Explore {e.neighborhood}, {e.borough}
              </Link>
            </p>
            <div className="nv-detail-where-map">
              <Map
                center={[e.lat, e.lng]}
                zoom={15}
                markers={[
                  {
                    id: e.slug,
                    lat: e.lat,
                    lng: e.lng,
                    label: "",
                    accessibleLabel: `${e.title} location`,
                  },
                ]}
                deferUntilVisible
              />
            </div>
            <h3 className="nv-detail-go-heading">How to get there</h3>
            <TransitOptions options={e.go.transit} />
          </section>
        </div>
        <BookingCard
          priceFrom={e.price}
          dates={dates}
          impact={e.impactPhrase}
          impactHref={`/work/navi/demo/impact#${e.impactTheme}`}
          spotsLeft={e.spotsLeft}
          onReserve={() => {
            /* demo: state lives inside BookingCard */
          }}
        />
      </div>
      <Reviews rating={e.rating} count={e.reviews} reviews={reviews} />
    </article>
  );
}
