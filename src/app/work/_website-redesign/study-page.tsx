import { ProjectWorkJump } from "@/components/project-work-jump";
import { getPublishedProjects } from "@/lib/content";
import type { ReactNode } from "react";
import { JuliusCoverFace } from "@/components/myles-97/julius-cover-art";
import Link from "next/link";
import { ReaderShell } from "@/components/myles-97/reader-shell";
import { ProjectOpeningFacts } from "@/components/project-opening-facts";
import { ProjectToc } from "@/components/project-toc";
import { readImageDimensions } from "@/lib/content";
import LiveArchitecture from "./live-architecture";
import { IndustryCards } from "./draft-exhibits";
import { BoardWindows } from "./board-windows";
import { navigationOriginals, websiteMeta } from "./study";
import { LiveHomeChapter } from "./live-home";
import { TransitionFilm } from "./transition-film";
import { HandoffPages, HomeDirections } from "./design-comparisons";
import "./website-reader.css";


const chapters = [
  { id: "architecture", title: "A menu for five kinds of buyers", stage: "Site menu" },
  { id: "homepages", title: "Opening with job titles or a county map", stage: "Homepage drafts" },
  { id: "combined-home-title", title: "Pipefitter first, then Wake County", stage: "Combined homepage" },
  { id: "workforce-boards", title: "Designing the Workforce Boards page", stage: "Workforce boards" },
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
      <p className="jw-chapter-lead" data-reader-lead>{lead}</p>
    </header>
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
      <div className="jw-cover-art" data-project-enter-cover>
        <JuliusCoverFace project="julius-website" animated />
      </div>
      <div className="jw-opening-details">
        <div className="jw-masthead">
          <p className="jw-eyebrow">August to November 2026</p>
          <h1 id="project-title" className="project-hero-title">{websiteMeta.title}</h1>
          <p data-reader-opening-lead className="jw-opening-lede" id="project-context">People knew Julius Education for Career Map, its tool for exploring career paths. I redesigned the website to show how a North Carolina college could use local hiring data to decide whether to train pipefitters.</p>
        </div>
        <ProjectOpeningFacts
          role="Product design intern. I designed and built the site in React with Claude Code."
          team="Senior designer Alexis Li and Julius’s vice presidents reviewed my designs."
          goal="Help five buyer groups find the tools they needed."
          outcome="A working 15-page site for review with the co-CEOs."
          proof={{ label: "Compare the homepage drafts", href: "#homepages" }}
        />
      </div>
    </header>
    <div className="case-book">
      <aside className="book-index" aria-label="Chapter index"><ProjectToc sections={chapters} /></aside>
      <div className="book-pages">
        <Chapter index={0} lead={<>
          In September, my plan gave each type of data its own page. Someone looking for salary data could go straight there. In October, the vice presidents asked for a different starting point. <strong>Visitors could choose their type of organization.</strong> The menu included a higher education page for colleges and a separate entry for local workforce boards, which help plan job training for their regions.
        </>}>
          <LiveArchitecture originals={menus} />
          <p className="jw-after">Someone who came looking for Career Map could still find it in the product menu. For someone hearing about Julius for the first time, I wanted the homepage to show what the data could tell them about one job before they had to choose a page.</p>
        </Chapter>
        <Chapter index={1} lead={<>
          A college deciding whether to train pipefitters needs to know if local employers are hiring for that trade. Federal statistics count plumbers, pipefitters, and steamfitters under one code. <strong>Julius could count pipefitter openings separately from plumber openings.</strong> One homepage draft opened with that comparison. The other opened with a map of North Carolina.
        </>}>
          <HomeDirections />
          <p className="jw-after">When I showed the county map to the vice president, he wanted buyers to see what Julius could tell them about a specific job first.</p>
        </Chapter>
        <Chapter index={2} lead={<>
          I kept Home A’s job-title comparison at the top and moved Home B’s map further down. <strong>By the time visitors reached Wake County, they knew which job to look for.</strong>
        </>}>
            <LiveHomeChapter />
            <div className="jw-film-spread">
              <div className="jw-film-note"><h3>From Pipefitter to Wake County</h3><p>Further down the homepage, the map came into view as visitors scrolled past the partner logos. This clip ends when Wake County lights up. That was where a college could start looking for employers hiring pipefitters.</p></div>
              <TransitionFilm />
            </div>
            <p className="jw-after" id="motion-kit">I gave the team <Link href="/work/julius-design-system#shared-timing">three timing choices</Link> for animations elsewhere on the site. A button press needed a quick response. A section coming into view could take a little longer.</p>
            <p className="jw-after">When I showed the earlier drafts to the team, I could see where people started scrolling faster. With the combined version, they stayed with the pipefitter example all the way to Wake County. My sense was that it was easier to follow what Julius did once they could see where that one job led.</p>
        </Chapter>
        <Chapter index={3} lead={<>
          The homepage showed where employers needed pipefitters. A workforce board also had to decide which training to support. <strong>I paired each task on the board’s page with a tool that could help</strong>, using examples from the sales team.
        </>}>
          <BoardWindows />
          <p className="jw-after">The team could use the same layout for another audience. On a college page, a question about adding a course could sit beside a list of local employers hiring for that job.</p>
        </Chapter>
        <Chapter index={4} lead={<>
          The examples so far followed jobs in the trades. A college with a healthcare program needed a way to find its own field. <strong>On the Industries page, buyers could start with the field they worked in.</strong>
        </>}>
          <div className="jw-comparison" id="industries"><IndustryCards /></div>
          <p className="jw-after">My first design put all the jobs in a sort of visual galaxy, where each cluster was an industry and the individual stars were roles. You could see the scale, but it was easy to miss that selecting a star opened that role. A list made the roles easier to find, though fewer sectors fit on screen. <strong>With the grid, a buyer could spot Healthcare and open the card to see jobs like Medical Assistant.</strong></p>
          <p className="jw-after">Career Map showed where an electrical apprentice could go next. These shorter excerpts from Workforce Planning and a customer story show how a college could compare hiring with wages and find gaps in local healthcare training.</p>
          <HandoffPages />
          <section className="jw-handoff-summary project-proof-target" id="november-handoff" aria-labelledby="handoff-scope">
            <h3 id="handoff-scope">What I handed off</h3>
            <p>On November 13, my last day, I handed the team <strong>a working 15-page site in light and dark modes.</strong> A college could explore jobs by industry, browse the tools, and request a demo. The site also included a customer story library, four full stories, and a page explaining where Julius got its job data.</p>
            <p id="handoff-launch">The team’s next step was to review the site with the co-CEOs. Before launch, they still needed final approval on the homepage copy and permission to publish the customer stories. Testing the pages on phones and with a screen reader was also on the handoff list. As of December 2026, Julius still uses its earlier public site.</p>
          </section>
          <ProjectWorkJump currentSlug={websiteMeta.slug} projects={projects} />
        </Chapter>
      </div>
    </div>
  </ReaderShell>;
}
