import Link from "next/link";
import { ExperienceCard } from "@/components/navi/demo/ExperienceCard";
import { Avatar, Rating } from "@/components/navi/ui";
import {
  experiencesByHost,
  hostAggregate,
  type Host,
} from "@/lib/navi/hosts";
import { neighborhoodSlug } from "@/lib/navi/neighborhoods";

export function HostView({ host }: { host: Host }) {
  const agg = hostAggregate(host.slug);
  const experiences = experiencesByHost(host.slug);
  const nbSlug = neighborhoodSlug(host.neighborhood);

  return (
    <article className="nv-host">
      <p className="nv-host-back">
        <Link href="/work/navi/demo/search">← Back to results</Link>
      </p>
      <div className="nv-host-profile">
        <header className="nv-host-head">
          <Avatar name={host.name} size="lg" src={host.avatarSrc} decorative />
          <div>
            <h1>{host.name}</h1>
            <Link href={`/work/navi/demo/neighborhood/${nbSlug}`}>
              Based in {host.neighborhood} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </header>
        <p className="nv-host-bio">{host.bio}</p>
        <dl className="nv-host-stats">
          {agg.reviewCount > 0 && (
            <div>
              <dt>Guest rating</dt>
              <dd><Rating value={Number(agg.averageRating.toFixed(2))} reviews={agg.reviewCount} /></dd>
            </div>
          )}
          <div><dt>Hosting</dt><dd>{host.yearsHosting} years</dd></div>
          <div><dt>Reply rate</dt><dd>{host.responseRate}%</dd></div>
        </dl>
      </div>
      <section aria-labelledby="host-experiences-heading" className="nv-host-experiences">
        <h2 id="host-experiences-heading" aria-label={`Experiences from ${host.name}`}>Experiences</h2>
        <ul className="nv-feed-grid" aria-labelledby="host-experiences-heading">
          {experiences.map((experience) => (
            <li key={experience.slug}>
              <ExperienceCard
                experience={experience}
                href={`/work/navi/demo/experience/${experience.slug}`}
              />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
