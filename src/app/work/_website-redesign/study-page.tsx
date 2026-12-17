import { ProjectWorkJump } from "@/components/project-work-jump";
import { getPublishedProjects } from "@/lib/content";
import type { ReactNode } from "react";
import { ReaderShell } from "@/components/myles-97/reader-shell";
import { ProjectOpeningFacts } from "@/components/project-opening-facts";
import { ExpandableImage } from "@/components/expandable-image";
import { ProjectToc } from "@/components/project-toc";
import { readImageDimensions } from "@/lib/content";
import LiveArchitecture from "./live-architecture";
import { IndustryCards } from "./draft-exhibits";
import { BoardWindows } from "./board-windows";
import { navigationOriginals, websiteMeta } from "./study";
import { HomepageOpening } from "./live-home";
import { TransitionFilm } from "./transition-film";
import { HandoffPages, HomeDirections } from "./design-comparisons";
import "./website-reader.css";
import "../julius-chapters.css";


const chapters = [
  { id: "architecture", title: "A menu for five kinds of buyers", stage: "Site menu" },
  { id: "homepages", title: "By job title or by county", stage: "Homepage drafts" },
  { id: "combined-home-title", title: "Why the job comparison came first", stage: "Combined homepage" },
  { id: "workforce-boards", title: "A template for five audiences", stage: "Workforce boards" },
  { id: "handoff", title: "Showing the jobs within each industry", stage: "November handoff" },
] as const;

function Chapter({ index, lead, children }: { index: number; lead: ReactNode; children: ReactNode }) {
  const chapter = chapters[index];
  return <article className="project-chapter jw-chapter" aria-labelledby={chapter.id}>
    <header className="chapter-opening jw-chapter-opening">
      <p className="project-chapter-meta">
        <span className="project-chapter-stage">{chapter.stage}</span>
        <span className="project-chapter-count">{index + 1} of {chapters.length}</span>
      </p>
      <h2 tabIndex={-1} id={chapter.id} className="project-chapter-title">{chapter.title}</h2>
    </header>
    <div className="project-section-body"><p>{lead}</p></div>
    {children}
  </article>;
}

export default async function JuliusWebsitePage() {
  const [projects, menus] = await Promise.all([
    getPublishedProjects(),
    Promise.all(navigationOriginals.map(async original => ({ ...original, ...await readImageDimensions(original.src) }))),
  ]);
  return <ReaderShell slug={websiteMeta.slug} title={websiteMeta.title} className="document-study julius-reader jw-reader">
    <header className="jw-opening">
      <HomepageOpening />
      <div className="jw-opening-details">
        <div className="jw-masthead">
          <p className="jw-eyebrow">August to November 2026</p>
          <h1 id="project-title" className="project-hero-title">{websiteMeta.title}</h1>
          <p data-reader-opening-lead className="jw-opening-lede" id="project-context">I turned a copy doc into a 15-page React site for leadership review. I used one job, Pipefitter, to show what sets Julius’s hiring data apart.</p>
        </div>
        <ProjectOpeningFacts
          role="Product design intern. I designed the site and used Claude Code to build it."
          team="Senior designer Alexis Li and Julius’s vice presidents."
          goal="Show buyers how Julius uses live labor market data across its tools."
          outcome="A working site in light and dark modes for the co-CEOs to review."
          proof={{ label: "Compare the homepage drafts", href: "#homepages" }}
        />
      </div>
    </header>
    <div className="case-book">
      <aside className="book-index" aria-label="Chapter index"><ProjectToc sections={chapters} readingEndId="november-handoff" /></aside>
      <div className="book-pages">
        <Chapter index={0} lead={<>
          In September, I organized the menu by data type. In October, the vice presidents asked me to <strong>let visitors start with their type of organization.</strong> Colleges would get their own page. So would workforce boards, which help plan local job training.
        </>}>
          <LiveArchitecture originals={menus} />
          <p className="jw-after">Someone looking for Career Map could still find it under Platform. For someone new to Julius, I wanted the homepage to explain the tools through one job.</p>
        </Chapter>
        <Chapter index={1} lead={<>
          A college considering a pipefitting program needs to know who’s hiring nearby. Federal statistics group plumbers, pipefitters, and steamfitters under one code. Home A showed how Julius could <strong>count pipefitter openings separately.</strong> Home B showed how a college could <strong>compare job postings county by county.</strong>
        </>}>
          <HomeDirections />
          <p className="jw-after">When I showed the vice president the county map, he wanted buyers to see what Julius could tell them about one job first.</p>
        </Chapter>
        <Chapter index={2} lead={<>
          The team wanted to show how <strong>live labor market data powers every Julius tool.</strong> I led with Home A because it showed how Julius could count postings separately for five jobs that share one federal code.
        </>}>
            <p className="jw-after">I pictured the data as thousands of dots. As visitors scrolled, the dots gathered into a sphere and opened into the job comparison.</p>
            <div className="jw-film-spread">
              <div className="jw-film-note"><h3>From Pipefitter to Wake County</h3><p>I brought in Home B’s map next. In this example, five Wake County employers had posted 530 openings across the skilled trades.</p></div>
              <TransitionFilm />
            </div>
            <p className="jw-after" id="motion-kit">After watching the team scroll through the drafts, I slowed the transition a bit so visitors could see which county the hiring figures belonged to.</p>
        </Chapter>
        <Chapter index={3} lead={<>
          The homepage showed where employers were hiring. A workforce board also needs to know whether people can train for those jobs nearby. <strong>I paired each task on the board’s page with a Julius tool</strong> and an example from the sales team.
        </>}>
          <BoardWindows />
          <p className="jw-after">When the deadline moved up, I turned this layout into a template. The team could swap in the tasks, tools, and examples for the other four audiences.</p>
        </Chapter>
        <Chapter index={4} lead={<>
          A college planning a healthcare program needed to see which jobs Julius covered. <strong>I gave buyers a way to browse by industry.</strong>
        </>}>
          <div className="jw-comparison" id="industries"><IndustryCards /></div>
          <p className="jw-after">My first design put the jobs in a sort of visual galaxy. Each cluster was an industry, but it was easy to miss that the glowing stars revealed job titles. A side index let buyers jump to an industry, but fewer sectors fit on screen. <strong>With the grid, a buyer could spot Healthcare and open the card to see jobs like Medical Assistant.</strong></p>
          <details className="jw-capture jw-industry-drafts" id="industry-drafts">
            <summary>Compare the galaxy and industry index</summary>
            <div className="jw-industry-pair">
              <figure>
                <ExpandableImage src="/projects/julius-website/industries-galaxy.png"
                  previewSrc="/projects/julius-website/industries-healthcare.png"
                  previewSize={{ width: 1200, height: 1200 }}
                  alt="A glowing star in the Healthcare cluster reveals Medical Assistant."
                  expandedAlt="Medical Assistant highlighted in the job list and the Healthcare galaxy."
                  width={2500} height={1560} unoptimized />
                <figcaption><strong>Galaxy</strong> · Medical Assistant</figcaption>
              </figure>
              <figure>
                <ExpandableImage src="/projects/julius-website/industries-index.png"
                  alt="The industry index sits beside Healthcare and Biotechnology. The open Healthcare card lists Medical Assistant." width={2400} height={1320} unoptimized />
                <figcaption><strong>Industry index</strong> · Healthcare expanded</figcaption>
              </figure>
            </div>
          </details>
          <p className="jw-after">I gave Career Map and Workforce Planning different layouts. One shows where a job could lead. The other lets a college compare hiring and wages.</p>
          <HandoffPages />
          <section className="jw-handoff-summary project-proof-target" id="november-handoff" aria-labelledby="handoff-scope">
            <h3 id="handoff-scope">What I handed off</h3>
            <p>On November 13, my last day, I handed off <strong>a working 15-page React site in light and dark modes.</strong> It included a demo request form, a page on Julius’s data sources, and a library with four customer stories.</p>
            <p id="handoff-launch">The co-CEOs still needed to review the site. Before launch, the team needed approval on the homepage copy, permission to publish the stories, and time to test on phones and with a screen reader. As of December 2026, Julius still uses its earlier site.</p>
          </section>
          <ProjectWorkJump currentSlug={websiteMeta.slug} projects={projects} />
        </Chapter>
      </div>
    </div>
  </ReaderShell>;
}
