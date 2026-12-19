import Link from "next/link";
import { Tag, Rating, ImpactSignal } from "@/components/navi/ui";
import { DemoPhoto } from "@/components/navi/demo/DemoPhoto";
import type { ExperienceSummary } from "@/lib/navi/experience-summary";

function statusBadge(tone: ExperienceSummary["tone"]) {
  if (tone === "popular") return "Popular";
  if (tone === "local") return "Locally owned";
  return null;
}

export function ExperienceCard({
  experience: e,
  href,
  onNavigate,
  navigation = "client",
  headingLevel = 3,
  preload = false,
  variant = "feed",
  onHover,
}: {
  experience: ExperienceSummary;
  href: string;
  onNavigate?: () => void;
  navigation?: "client" | "document";
  headingLevel?: 2 | 3;
  preload?: boolean;
  variant?: "feed" | "result";
  onHover?: (slug: string | undefined) => void;
}) {
  const prefix = variant === "result" ? "nv-result" : "nv-exp-card";
  const badge = statusBadge(e.tone);
  const CardLink = navigation === "document" ? "a" : Link;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const price = e.price === 0 ? "Free" : `$${e.price} per person`;
  const rating = <Rating value={e.rating} reviews={e.reviews} />;
  const impact = <ImpactSignal>{e.impactPhrase}</ImpactSignal>;
  return (
    <CardLink
      href={href}
      {...(onNavigate && navigation === "client" ? { onNavigate } : {})}
      className={prefix}
      onMouseEnter={onHover && (() => onHover(e.slug))}
      onMouseLeave={onHover && (() => onHover(undefined))}
      onFocus={onHover && (() => onHover(e.slug))}
      onBlur={onHover && (() => onHover(undefined))}
    >
      <div className={`${prefix}-photo`}>
        {badge && <span className={`nv-card-badge nv-card-badge--${e.tone}`}>{badge}</span>}
        <DemoPhoto
          src={e.photos[0].src}
          alt={e.photos[0].alt}
          sizes={variant === "result" ? "160px" : "(max-width: 720px) calc(100vw - 32px), 340px"}
          preload={preload}
        />
      </div>
      <div className={`${prefix}-body`}>
        {variant === "result" ? (
          <div className="nv-card-meta">
            <span>{e.category}</span>
            <span>{e.duration}</span>
          </div>
        ) : (
          <Tag tone="neutral">{e.category}</Tag>
        )}
        <Heading className={`${prefix}-title`}>{e.title}</Heading>
        <p className={`${prefix}-loc`}>
          {e.neighborhood}, {e.borough}
        </p>
        {variant === "result" ? (
          <>
            <div className="nv-card-terms">
              <p className="nv-result-price">{price}</p>
              {rating}
            </div>
            {impact}
          </>
        ) : (
          <>
            <p className="nv-exp-card-facts">
              {e.duration} · {e.groupSize}
            </p>
            {rating}
            {impact}
            <p className="nv-exp-card-price">{price}</p>
          </>
        )}
      </div>
    </CardLink>
  );
}
