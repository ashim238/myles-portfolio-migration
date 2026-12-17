import { Fragment } from "react";
import { ProjectWorkJump } from "@/components/project-work-jump";
import { JuliusCoverFace } from "@/components/myles-97/julius-cover-art";
import { ReaderShell } from "@/components/myles-97/reader-shell";
import { ProjectOpeningFacts } from "@/components/project-opening-facts";
import { ProjectToc } from "@/components/project-toc";
import { getPublishedProjects, readImageDimensions } from "@/lib/content";
import { TimingSpecimen } from "./julius-design-system/timing-specimen";
import { JuliusExhibit } from "./julius-exhibit";
import { CareerColorStudy } from "./julius-design-system/career-color-study";
import { SidebarComparison } from "./julius-design-system/sidebar-comparison";
import { LibraryAudit, LibraryInventory } from "./julius-design-system/library-inventory";
import { ComponentTrial } from "./julius-design-system/docs-trial";
import type { Exhibit, JuliusStudy } from "./julius-study-types";
import "./julius-reader.css";
import "./julius-chapters.css";

export async function SizedExhibit({ exhibit, priority = false }: { exhibit: Exhibit; priority?: boolean }) {
  const urls = new Set<string>();
  if (exhibit.kind === "video") {
    urls.add(exhibit.poster);
    if (exhibit.phoneRecording) urls.add(exhibit.phoneRecording.poster);
  }
  const images = exhibit.kind === "image" ? [exhibit]
    : exhibit.kind === "compare" ? [...exhibit.items, ...(exhibit.phoneItems ?? [])]
    : exhibit.stills ?? [];
  for (const image of images) {
    urls.add(image.src);
    if (image.mobileSrc) urls.add(image.mobileSrc);
  }
  const entries = await Promise.all(Array.from(urls, async (url) => [url, await readImageDimensions(url)] as const));
  return <JuliusExhibit exhibit={exhibit} priority={priority} dimensions={Object.fromEntries(entries)} />;
}

function StudyProse({ text }: { text: string }) {
  return text.split(/\*\*([^*]+)\*\*/g).map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : part
  );
}

function Copy({ paragraphs }: { paragraphs: string[] }) {
  if (!paragraphs.length) return null;
  return <div className="project-section-body">{paragraphs.map((p) => <p key={p}><StudyProse text={p} /></p>)}</div>;
}

export async function JuliusReader({ study }: { study: JuliusStudy }) {
  const projects = await getPublishedProjects();
  const sections = study.chapters.map(({ id, stage, title }) => ({
    id, stage, title,
    previousId: id === "dialog-review" ? "component-review-flow" : undefined,
  }));
  return (
    <ReaderShell slug={study.slug} title={study.title} className="document-study julius-reader">
      <div className="case-frontispiece">
        <div className="project-cover julius-cover" data-project-enter-cover>
          <JuliusCoverFace project="julius-design-system" animated />
        </div>
        <header className="hero project-hero">
          <p className="julius-dateline">{study.timeframe}</p>
          <h1 id="project-title" className="project-hero-title">{study.title}</h1>
          <p className="project-hero-lede">{study.summary}</p>
        </header>
        <ProjectOpeningFacts
          role={study.role}
          team={study.team}
          goal={study.goal}
          outcome={study.outcome}
          proof={study.proof}
        />
      </div>
      <div className="case-book">
        <aside className="book-index" aria-label="Chapter index"><ProjectToc sections={sections} readingEndId="november-library" /></aside>
        <div className="book-pages">
          {study.chapters.map((chapter, index) => (
            <article key={chapter.id} className="project-chapter" aria-labelledby={chapter.id}>
              <header className="chapter-opening" id={sections[index].previousId}>
                <p className="project-chapter-meta">
                  <span className="project-chapter-stage">{chapter.stage}</span>
                  <span className="project-chapter-count">{index + 1} of {sections.length}</span>
                </p>
                <h2 className="project-chapter-title" id={chapter.id}>{chapter.title}</h2>
              </header>
              <Copy paragraphs={chapter.paragraphs} />
              {chapter.id === "shared-timing" && <TimingSpecimen />}
              {chapter.id === "sidebar" && <SidebarComparison />}
              {chapter.id === "color" && <CareerColorStudy />}
              {chapter.id === "docs-site" && <ComponentTrial kind="docs-site" />}
              {chapter.exhibits?.map((exhibit) =>
                chapter.id === "dialog-review" && exhibit.kind === "image" ? (
                  <details className="julius-release-index" key={exhibit.title}>
                    <summary>See the review form I built for the senior designer<span className="julius-release-toggle" aria-hidden="true" /></summary>
                    <SizedExhibit exhibit={exhibit} />
                  </details>
                ) : <SizedExhibit key={exhibit.title} exhibit={exhibit} />
              )}
              {chapter.examples?.map(example => (
                example.trial === "disabled-buttons" ? (
                  <details key={example.trial} className="julius-release-index">
                    <summary>How I handled disabled buttons<span className="julius-release-toggle" aria-hidden="true" /></summary>
                    <Copy paragraphs={[example.text]} />
                    <ComponentTrial kind={example.trial} />
                  </details>
                ) : (
                  <Fragment key={example.trial}>
                    <Copy paragraphs={[example.text]} />
                    <ComponentTrial kind={example.trial} />
                  </Fragment>
                )
              ))}
              {chapter.after && <Copy paragraphs={chapter.after} />}
              {chapter.id === "sidebar" && <LibraryAudit />}
              {chapter.id === "color" && (
                <details className="julius-release-index">
                  <summary>Try the colors on a pair of buttons<span className="julius-release-toggle" aria-hidden="true" /></summary>
                  <ComponentTrial kind="color" />
                </details>
              )}
              {chapter.id === "docs-site" && (
                <LibraryInventory>
                  <SizedExhibit exhibit={study.cover} />
                </LibraryInventory>
              )}
            </article>
          ))}
        </div>
      </div>
      <ProjectWorkJump currentSlug={study.slug} projects={projects} />
    </ReaderShell>
  );
}
