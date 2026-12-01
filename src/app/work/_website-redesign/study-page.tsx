import { ProjectWorkJump } from "@/components/project-work-jump";
import { getPublishedProjects } from "@/lib/content";
import type { ReactNode } from "react";
import Image from "next/image";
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
  { id: "architecture", title: "Who the site was for", stage: "Site planning" },
  { id: "homepages", title: "Two ways to open the homepage", stage: "Design exploration" },
  { id: "combined-home-title", title: "Following a pipefitter into Wake County", stage: "Motion design" },
  { id: "workforce-boards", title: "What a workforce board could do with the data", stage: "Product illustration" },
  { id: "handoff", title: "From one job to the Industries page", stage: "November handoff" },
] as const;

function Chapter({ index, lead, children }: { index: number; lead: string; children: ReactNode }) {
  const chapter = chapters[index];
  return <article className="project-chapter jw-chapter" aria-labelledby={chapter.id}>
    <header className="chapter-opening jw-chapter-opening">
      <p className="project-chapter-meta">
        <span className="project-chapter-stage">{chapter.stage}</span>
        <span className="project-chapter-count">{index + 1} of {chapters.length}</span>
      </p>
      <h2 tabIndex={-1} id={chapter.id} className="project-chapter-title">{chapter.title}</h2>
      <p className="jw-chapter-lead">{lead}</p>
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
        <p className="jw-opening-lede" id="project-context">People knew Julius for Career Map, which shows where a job can lead. I designed and built a website to show buyers what else Julius could tell them from job postings. On the homepage, I followed one job, pipefitter, all the way to the employers hiring in Wake County, North Carolina.</p>
      </div>
      <div className="jw-cover-art"><Image unoptimized loading="eager" src="/projects/julius-website/combined.webp" alt="The combined Julius homepage opens with a field of dots beside the headline about jobs, skills, and career paths." width={1200} height={612} style={{ display: "block", width: "100%", height: "auto" }} /></div>
      <ProjectOpeningFacts
        role="Product design intern. I took the site from rough wireframes to high-fidelity designs for the homepage, product pages, and audience pages, and built it in React with Claude Code."
        team="I reviewed the wireframes with Alexis Li, our senior designer, before showing them to the VPs."
        goal="Help buyers follow one job from a broad category to a local hiring example."
        outcome="By November, I’d built a working website the team could take to the co-CEOs for review. Workforce Boards gave them a template for four more audience pages."
        proof={{ label: "Compare the homepage drafts", href: "#homepages" }}
      />
    </header>
    <div className="case-book">
      <aside className="book-index" aria-label="Chapter index"><ProjectToc sections={chapters} /></aside>
      <div className="book-pages">
        <Chapter index={0} lead="My first plan gave each type of data its own page. If you already knew you wanted salary data, you could go straight there. In October, the VPs asked me to organize Solutions around the people buying it. A workforce board would have its own page, alongside pages for four other audiences.">
          <LiveArchitecture originals={menus} />
          <p className="jw-after">That left a different job for the homepage. Before anyone picked a product or an audience page, I wanted them to see what Julius could tell them about one job.</p>
        </Chapter>
        <Chapter index={1} lead="Say you want to know who’s hiring pipefitters in Wake County. In federal labor data, pipefitters share a job code with plumbers and steamfitters. The annual openings figure counts jobs across that whole group. On the homepage, you could pick out Pipefitter and follow that job into Wake County.">
          <HomeDirections />
          <p className="jw-after">Home A opened with the jobs inside that federal code. Home B opened with local hiring. When the VP saw Home B, he wanted us to lead with what Julius could tell you about a specific job. I kept the opening animation from Home A and moved Home B’s county map further down the page.</p>
        </Chapter>
        <Chapter index={2} lead="I used the same five job titles in the opening animation and the slider. The animation puts them under one code. Moving the divider lets you pick out Pipefitter before you see it again on the map.">
            <LiveHomeChapter />
            <div className="jw-film-spread">
              <div className="jw-film-note"><h4>From the slider to Wake County</h4><p>I carried Pipefitter from the slider into the map so you could pick out one job from the federal code, then see who was hiring for it in Wake County.</p></div>
              <TransitionFilm />
            </div>
            <p className="jw-after">When I showed the earlier drafts to the team, I could see where people started scrolling faster. With the combined version, they stayed with the pipefitter example all the way to Wake County. My sense was that it was easier to follow what Julius did once they could see where that one job led.</p>
        </Chapter>
        <Chapter index={3} lead="On the homepage, the example ended once you could see who was hiring. For the Workforce Boards page, the sales team’s copy went a step further. It started with local hiring, then moved into career guidance and training. I used that order for the page and drew each tool from its actual product screen.">
          <BoardWindows />
          <p className="jw-after">Workforce Boards became the template for the other four audience pages.</p>
        </Chapter>
        <Chapter index={4} lead="Following a pipefitter through the homepage gave buyers one job to get to know. Someone working in healthcare still needed to see where their work fit. The team wanted the Industries page to show how many sectors Julius already covered.">
          <div className="jw-comparison" id="industries"><IndustryCards /><OriginalPage page="industries"/></div>
          <p className="jw-after">My first design put all the jobs in a galaxy. You could see the scale, but it was easy to miss that each dot opened a role. A list made the roles easier to find, though fewer sectors fit on screen. With the grid, a buyer could spot Healthcare and open the card to see jobs like Medical Assistant.</p>
          <p className="jw-after">By November I’d also built the Solutions hub, the product pages, and All modules, a directory where buyers could explore the tools. These are three of the pages the team could explore in the handoff.</p>
          <HandoffPages />
          <p className="jw-after">The handoff also included the customer stories library with two stories, the Sources page, and the demo request form. I gave the team a working site they could click through with the co-CEOs.</p>
          <p className="jw-after" id="motion-kit">I built a motion kit for the rest of the site, too. Section reveals, hero entrances, product previews, and button presses could use the same <Link href="/work/julius-design-system#shared-timing">three timing tokens</Link>.</p>
        </Chapter>
      </div>
    </div>
    <ProjectWorkJump currentSlug={websiteMeta.slug} projects={projects} />
  </ReaderShell>;
}
