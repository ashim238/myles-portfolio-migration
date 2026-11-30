import Link from "next/link";
import { ProjectWorkJump } from "@/components/project-work-jump";
import { getPublishedProjects } from "@/lib/content";
import type { ReactNode } from "react";
import { JuliusCoverFace } from "@/components/myles-97/julius-cover-art";
import { ReaderShell } from "@/components/myles-97/reader-shell";
import { ProjectOpeningFacts } from "@/components/project-opening-facts";
import { ProjectToc } from "@/components/project-toc";
import { SizedExhibit } from "../julius-reader";
import type { Exhibit, ExhibitItem } from "../julius-study-types";
import { readImageDimensions } from "@/lib/content";
import { navigationOriginals, websiteMeta, websiteSources as sources } from "./study";
import LiveCareer from "./live-career";
import LiveArchitecture from "./live-architecture";
import { LiveHomeChapter, LiveHomeCover } from "./live-home";
import { BoardWindows } from "./board-windows";
import { TransitionFilm } from "./transition-film";
import { HomeDirections, IndustryDirections, HandoffPages } from "./design-comparisons";
import { ActionInContext } from "./career-map-action";
import "./website-reader.css";



const chapters = [
  { id: "career-map", title: "Career Map gets its own page", stage: "Prototyping" },
  { id: "architecture", title: "From datasets to audiences", stage: "Information architecture" },
  { id: "workforce-boards", title: "Three tools for workforce boards", stage: "Product illustration" },
  { id: "homepages", title: "Following one job through the homepage", stage: "Motion design" },
  { id: "industries", title: "The Industries grid", stage: "Design exploration" },
  { id: "handoff", title: "The November handoff", stage: "Delivery" },
] as const;

function Chapter({ index, lead, children }: { index: number; lead: string; children: ReactNode }) {
  const chapter = chapters[index];
  return <article className="project-chapter jw-chapter" aria-labelledby={chapter.id}>
    <header className="chapter-opening jw-chapter-opening">
      <p className="project-chapter-meta">
        <span className="project-chapter-stage">{chapter.stage}</span>
        <span className="project-chapter-count">{index + 1} of {chapters.length}</span>
      </p>
      <h2 id={chapter.id} className="project-chapter-title">{chapter.title}</h2>
      <p className="jw-chapter-lead">{lead}</p>
    </header>
    {children}
  </article>;
}

function Records({ label, children }: { label: string; children: ReactNode }) {
  return <details className="jw-records"><summary>{label}</summary><div className="jw-records-body">{children}</div></details>;
}

function ComparisonItems({ exhibit }: { exhibit: Exhibit }) {
  if (exhibit.kind !== "compare") return null;
  return <div className="jw-record-plates">{exhibit.items.map(item => <Plate key={item.label} item={item} />)}</div>;
}

function Plate({ item }: { item: ExhibitItem }) {
  return <SizedExhibit exhibit={{ ...item, kind: "image", title: item.label }} />;
}

function PageThumbnail({ href, src, title, detail }: { href: string; src: string; title: string; detail: string }) {
  return <a className="jw-page-thumbnail" href={href}>
    {/* The actual page crop is a visual identifier; the label names its destination. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={"/projects/julius-website/" + src + ".webp"} alt="" width="90" height="60" />
    <span><small>{detail}</small><strong>{title}</strong></span><span aria-hidden="true" className="jw-jump-arrow">↓</span>
  </a>;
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
        <p className="jw-opening-lede" id="project-context">People knew Julius for Career Map, which shows where a job can lead. The team wanted buyers to see how the same labor market data powered its other tools.</p>
      </div>
      <div className="jw-cover-art" data-project-enter-cover><JuliusCoverFace project="julius-website" animated /></div>
      <ProjectOpeningFacts
        role="Product design intern. I took the site from rough wireframes to roughly 14 high-fidelity page designs, including alternates, and built it in React with Claude Code."
        team="I reviewed the wireframes with Alexis Li, our senior designer, before showing them to the VPs."
        goal="Help buyers find the Julius tools that fit their work."
        outcome="By November, I’d built a working website the team could take to the co-CEOs for review. The Workforce Boards page gave them a template for four more audience pages."
        proof={{ label: "Try Career Map", href: "#career-map-walkthrough" }}
      />
      <nav className="jw-other-pages" aria-label="Pages from the redesign">
        <PageThumbnail href="#career-map" src="role-phone" title="Career Map" detail="Product page" />
        <PageThumbnail href="#workforce-boards" src="training-phone" title="Workforce Boards" detail="Audience page" />
        <PageThumbnail href="#industries" src="grid" title="Industries" detail="Sector coverage" />
      </nav>
    </header>
    <div className="case-book">
      <aside className="book-index" aria-label="Chapter index"><ProjectToc sections={chapters} /></aside>
      <div className="book-pages">
        <Chapter index={0} lead="In my first wireframe, Career Map was just a gray box on the career navigation page. It was one of the products people already knew Julius for, and I wanted to give them a chance to see how it worked. I gave it a page of its own and built a four-step walkthrough around the Electrical Apprentice role.">
          <ComparisonItems exhibit={sources.process} />
          <p className="jw-after">On the homepage, each dot stood for a job. I kept that idea going in Career Map so you could recognize the same job data and follow a line from the apprentice’s dot to Journey Electrician.</p>
          <LiveCareer />
          <p className="jw-after">I stopped the guided scroll once the apprentice reached Journey Electrician. From there, someone could skip straight to the county or industry example that interested them. I had government buyers in mind, so I made sure you could choose a step with motion turned off.</p>
          <p className="jw-after" id="motion-kit">I built a motion kit for the rest of the site, too. Section reveals, hero entrances, product previews, and button presses could use the same <Link href="/work/julius-design-system#shared-timing">three timing tokens</Link>.</p>
        </Chapter>
        <Chapter index={1} lead="The team wanted buyers to understand the labor market data behind Career Map, so my first site plan gave each dataset its own page. In October, the VPs asked me to organize Solutions by audience. Career Map kept its own page under Platform. Workforce Boards was one of five pages in the new Solutions menu.">
          <LiveArchitecture originals={menus} />
          <div className="jw-film-note">
            <h3 id="editing-sales-copy">Editing the sales copy</h3>
            <p>Some of the sales copy sounded like something you’d say on a call. Once I put it in the wireframes, Alexis and I could see where a heading felt awkward or a paragraph took up half the screen. When we had two names for the same tool internally, I went back to the sales-call transcripts to see what customers called it.</p>
          </div>
        </Chapter>
        <Chapter index={2} lead="The sales team’s copy started with local hiring, then moved into career guidance and training. I used that order for the page and drew each tool from its actual product screen to ground the narrative in something tangible. For the Training Catalog, I kept the program names, providers, and lengths so a counselor could compare two options.">
          <BoardWindows />
          <Records label="Screens from the Workforce Boards page"><ComparisonItems exhibit={sources.boards} /></Records>
        </Chapter>
        <Chapter index={3} lead="Home A opened with five jobs that share one federal code. Home B led with county and regional hiring data. When the VP saw Home B, he wanted us to lead with how Julius breaks down broad job codes. Hiring managers can filter the data by the specific roles they’re hiring for. I brought Home A’s animation back into the hero and kept Home B’s county map further down the page.">
          <HomeDirections />
          <section aria-labelledby="combined-home-title" className="jw-combined-home">
            <h3 id="combined-home-title">The combined homepage</h3>
            <div className="jw-home-sequence">
              <LiveHomeCover />
              <LiveHomeChapter />
            </div>
            <div className="jw-film-spread">
              <div className="jw-film-note"><h4>From the slider to Wake County</h4><p>I carried Pipefitter from the slider into the map so you could pick out one job from the federal code, then see who was hiring for it in Wake County.</p></div>
              <TransitionFilm />
            </div>
          </section>
        </Chapter>
        <Chapter index={4} lead="The team wanted the Industries page to show the range of sectors Julius covered and how that list kept growing. I started with a galaxy of jobs, tried an index, and landed on a grid of expandable sector cards.">
          <IndustryDirections />
        </Chapter>
        <Chapter index={5} lead="In November I handed over a working site the team could take to the co-CEOs. They could click through the homepage, explore the product pages, read a customer story, and try the demo request. Of the five audience pages, I’d finished Workforce Boards. It gave the team a template for the other four.">
          <HandoffPages />
          <ActionInContext />
          <p className="jw-after">The data team’s notes for How Our Data Works arrived as my internship was ending. I would’ve liked to follow one job posting from the raw data into Career Map on that page.</p>
        </Chapter>
      </div>
    </div>
    <ProjectWorkJump currentSlug={websiteMeta.slug} projects={projects} />
  </ReaderShell>;
}
