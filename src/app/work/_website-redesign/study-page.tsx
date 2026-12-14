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
import { HandoffPages, HomeDirections, OriginalPage } from "./design-comparisons";
import "./website-reader.css";


const chapters = [
  { id: "architecture", title: "A menu for five kinds of buyers", stage: "Site menu" },
  { id: "homepages", title: "Opening with job titles or a county map", stage: "Homepage drafts" },
  { id: "combined-home-title", title: "Pipefitter first, then Wake County", stage: "Combined homepage" },
  { id: "workforce-boards", title: "Finding a gap in local job training", stage: "Workforce boards" },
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
      <div className="jw-masthead">
        <div className="jw-titleblock">
          <p className="jw-eyebrow">Julius Education <span> / </span> August to November 2026</p>
          <h1 id="project-title" className="project-hero-title">{websiteMeta.title}</h1>
        </div>
        <p data-reader-opening-lead className="jw-opening-lede" id="project-context">People knew Julius Education for Career Map, a tool for exploring career paths. Julius also analyzed job postings for colleges and workforce agencies. I designed and built a website to show how a North Carolina college could use those postings to decide whether to train pipefitters.</p>
      </div>
      <figure className="jw-cover-art" data-project-enter-cover>
        <JuliusCoverFace project="julius-website" animated />
        <figcaption>The cover illustrates one path someone could explore in Career Map, from electrical apprentice to journey electrician.</figcaption>
      </figure>
      <ProjectOpeningFacts
        role="I was the product design intern. I took the homepage, product pages, and audience pages from early layouts to detailed designs, then built them in React with Claude Code."
        team="I reviewed the early layouts with Alexis Li, our senior designer, before showing them to the company’s vice presidents."
        goal="Show how a college could use local job postings to see whether employers needed pipefitters before deciding to train people for that work."
        outcome="I handed over a working 15-page website in November for the team to review with the co-CEOs. As of December 2026, Julius still uses its earlier public site."
        proof={{ label: "Compare the homepage drafts", href: "#homepages" }}
      />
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
          <p className="jw-after">Home A opened by separating the job titles. Home B started on a county map. When I showed Home B to the vice president, he wanted buyers to see what Julius could tell them about a specific job first. I kept Home A’s opening animation and moved Home B’s map further down, so visitors would reach Wake County with a job in mind.</p>
        </Chapter>
        <Chapter index={2} lead={<>
          In the combined homepage, the divider reveals five job titles with Pipefitter highlighted. <strong>By the time visitors reached Wake County, they knew which job to look for.</strong>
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
          A workforce board deciding which training to support needs to know what’s missing locally. <strong>In this example, the county has no training program for pipefitters.</strong> I built the board’s page around examples from the sales team. Two more illustrations follow a counselor helping someone become an electrical apprentice.
        </>}>
          <BoardWindows />
          <p className="jw-after">The team could reuse this layout for the other four audiences and choose a different example for each one.</p>
        </Chapter>
        <Chapter index={4} lead={<>
          The homepage used one trade to explain Julius. Someone from a college with a medical assistant program still needed to know whether Julius covered healthcare. <strong>The industry cards let buyers see the jobs in their field.</strong> Opening Healthcare revealed Medical Assistant alongside three other roles.
        </>}>
          <div className="jw-comparison" id="industries"><IndustryCards /><OriginalPage page="industries"/></div>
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
