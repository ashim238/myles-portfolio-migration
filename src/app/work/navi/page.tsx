import type { Metadata } from "next";
import { Jost, Lato } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "../julius-chapters.css";
import "./case-study.css";
import { notFound } from "next/navigation";
import { CaseOpeningMotion } from "@/components/case-opening-motion";
import { LeadMedia } from "@/components/lead-media";
import { ReaderShell } from "@/components/myles-97/reader-shell";
import { ProjectOpeningFacts } from "@/components/project-opening-facts";
import { RecruiterCut } from "@/components/recruiter-cut";
import { TransitionLink } from "@/components/transition-link";
import { ProjectEvidenceDisclosure } from "@/components/project-evidence-disclosure";
import { ProjectChapter } from "@/components/project-chapter";
import { ProjectToc } from "@/components/project-toc";
import { ProjectWorkJump } from "@/components/project-work-jump";
import {
  CompositionStrip,
  HeatmapExplorer,
  HeuristicInsightCards,
  NaviAnimReady,
  SurveyResponseChart,
} from "@/components/navi";
import { NaviDemoEmbed } from "@/components/navi-demo-embed";
import { GuideSample } from "@/components/navi/guide-sample";
import { NaviResearchArtifacts } from "@/components/navi/research-artifacts";
import { getProjectBySlug, getPublishedProjects } from "@/lib/content";
import {
  NAVI_SURVEY_META,
  NAVI_SURVEY_STATS,
} from "@/lib/navi-survey-data";
import { CASE_STUDY_CHAPTERS } from "@/lib/project-chapters";
import { createRouteMetadata } from "@/lib/site-config";

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-navi-display",
  display: "swap",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-navi-ui",
  display: "swap",
});

const chapters = CASE_STUDY_CHAPTERS.navi;
const naviProof = {
  label: "Try the booking flow",
  href: "/work/navi/demo",
};
const [overcrowdingStat, authenticExperienceStat] = NAVI_SURVEY_STATS;

const NAVI_DESCRIPTION =
  "A regenerative travel platform concept for NYC neighborhood experiences, developed in a graduate studio and rebuilt for this portfolio.";

export const metadata: Metadata = createRouteMetadata({
  title: "Navi",
  description: NAVI_DESCRIPTION,
  path: "/work/navi",
  image: "/og/navi",
  type: "article",
});

export default async function NaviPage() {
  const project = await getProjectBySlug("navi");
  if (!project || project.status !== "published") {
    notFound();
  }

  const allProjects = await getPublishedProjects();

  return (
    <ReaderShell
      slug="navi"
      title="Navi"
      className={`nv-page ${jost.variable} ${lato.variable}`}
    >
      <nav className="project-topbar" aria-label="Breadcrumb">
        <TransitionLink href="/#work">
          <span aria-hidden="true">←</span>
          Projects
        </TransitionLink>
      </nav>

      <div className="case-frontispiece">
        <section className="hero project-hero nv-hero" aria-labelledby="nv-title">
          <p className="nv-eyebrow">Graduate studio · 2025</p>
          <h1 id="nv-title" className="project-hero-title nv-title">Navi</h1>
          <p className="project-hero-lede nv-lede">
            The heatmap could show people where to go, but not what to do when
            they got there. Learn, Plan, Go grew out of that gap.
          </p>
        </section>
        <LeadMedia
          cover="/projects/navi/opening-1280.webp"
          smallCover="/projects/navi/opening-640.webp"
          alt="Navi neighborhood experience search results and cards on a tablet on a wooden table."
          width={1280}
          height={861}
          presentation="story"
        >
          <CaseOpeningMotion variant="navi" />
        </LeadMedia>
        <ProjectOpeningFacts
          role="UI/UX designer. I built the team’s design system."
          goal="Help visitors find and book experiences with local businesses in NYC."
          outcome="A functional team Figma prototype, followed by my solo React portfolio demo."
          proof={naviProof}
        />
      </div>
      <RecruiterCut
        timeline="January 2025 – June 2025"
        tools="Figma, FigJam, React, TypeScript"
        moves={[]}
      />

      <div className="case-book">
        <aside className="book-index" aria-label="Chapter index">
          <ProjectToc sections={chapters} readingEndId="nv-scope" trackHeadingOffset />
        </aside>
        <div className="book-pages">
          <ProjectChapter
            entry={chapters[0]}
            index={1}
            total={chapters.length}
            variant="navi"
          >
            <section className="project-section nv-section" aria-labelledby="nv-heatmap">
              <div className="project-section-body">
                <p>
                  Our studio brief on regenerative tourism asked how visitors
                  could support local businesses, artisans and longtime residents
                  in New York. The Manhattan heatmap was our first idea.
                </p>
                <p>
                  You could go somewhere less crowded and still have no idea
                  what was there. I wanted you to be able to look for <strong>a
                  cooking class in Astoria</strong> and find a bakery you’d never
                  heard of.
                </p>
              </div>
              <div className="nv-booking-example">
                <Image
                  src="/projects/navi-demo/greek-baking-1.jpg"
                  alt="Rolling pin and dough on a floured table"
                  width={420}
                  height={320}
                  sizes="(max-width: 600px) 90vw, 275px"
                />
                <div>
                  <h3>Book a pastry class</h3>
                  <p>In my React demo, pick a date and reserve a spot.
                  You’ll see a sample confirmation without being charged.</p>
                  <Link href="/work/navi/demo/search?q=cooking+in+Astoria">
                    See results for “cooking in Astoria” <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
              <h3 className="project-evidence-heading" id="nv-heatmap">Our first prototype</h3>
              <div className="project-section-body">
                <p>
                  We chose the areas to highlight ourselves.{" "}
                  <strong>We had no live tourist-density or geo-analytics data.</strong>
                </p>
              </div>
              <HeatmapExplorer />
            </section>
          </ProjectChapter>

          <ProjectChapter entry={chapters[1]} index={2} total={chapters.length} variant="navi">
            <section className="project-section nv-section nv-section--audit" aria-labelledby="nv-research">
              <div className="project-section-body">
                <p>
                  <strong>I collected 14 resident and stakeholder responses,</strong>{" "}
                  including two from Manhattan businesses.
                  The sample included longtime residents and many college-aged
                  people, so it doesn&apos;t stand in for all NYC residents.
                </p>
                <p>
                  Asked how they picked places to visit, <strong>13 of 14
                  chose social media</strong> and nine chose recommendations from
                  friends. People could pick both.
                </p>
                <p>
                  I remember local businesses talking about getting discovered
                  outside of social media and getting people to come back.
                  That’s why we paired neighborhood and activity in search.
                </p>
                <p className="nv-survey-note">
                  {NAVI_SURVEY_META.source}.
                </p>
              </div>
              <SurveyResponseChart />
              <ProjectEvidenceDisclosure summary="What else came up in the research">
                <p>
                  {overcrowdingStat.count} of {NAVI_SURVEY_META.responseCount} responses (
                  {overcrowdingStat.label}) named overcrowding and over-tourism.{" "}
                  {authenticExperienceStat.count} of {NAVI_SURVEY_META.responseCount} (
                  {authenticExperienceStat.label}) named a lack of authentic
                  experiences.
                </p>
                <p>Survey responses mentioned rising costs, local-business displacement
                  and repeat visitor relationships. Tourism professionals described
                  regenerative work already happening across the city.</p>
              </ProjectEvidenceDisclosure>
              <h3 className="project-evidence-heading" id="nv-research">What travel platforms already offered</h3>
              <div className="project-section-body">
                <p>
                  The team audited six travel platforms. I evaluated Airbnb with
                  Kaori Ogawa and Amy Zhang against Nielsen&apos;s ten heuristics.
                </p>
              </div>
              <HeuristicInsightCards />
            </section>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[2]}
            index={3}
            total={chapters.length}
            variant="navi"
            showSummary={false}
          >
            <div className="project-section nv-section project-section--wide nv-section--wide">
              <div className="project-section-body">
                <p>
                  I grouped responses into three archetypes. <strong>Digital nomads,
                  ethical travelers, and visitors already contributing to
                  communities</strong> were early audience hypotheses. We hadn’t validated those groups.
                </p>
                <p>
                  I organized <strong>Learn, Plan, Go</strong> around who’s hosting,
                  what to bring and how to get there.
                </p>
              </div>
              <figure className="nv-field-guide" aria-label="Learn, Plan, Go">
                <figcaption><strong>Prospect Park carriage ride</strong></figcaption>
                <ol>
                  <li><h4>Learn</h4><GuideSample stage="Learn" />
                    <p>Learn covers the neighborhood, activity, and host so someone can
                    try something new without feeling like a fish out of water.</p>
                  </li>
                  <li><h4>Plan</h4><GuideSample stage="Plan" />
                    <p>Plan is supposed to help someone, well, plan. I wanted it to show
                    activity requirements and a small-business cost breakdown.</p>
                  </li>
                  <li><h4>Go</h4><GuideSample stage="Go" />
                    <p>I pictured Go showing eco-friendly routes from the visitor&apos;s current location.</p>
                  </li>
                </ol>
              </figure>
              <div className="project-section-body">
                <p>
                  Visitors could book directly with a partner in a separate
                  module in Figma. My demo lists travel options. Live directions
                  and the full cost breakdown are still on my list.
                </p>
              </div>
              <NaviResearchArtifacts />
            </div>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[3]}
            index={4}
            total={chapters.length}
            variant="navi"
            showSummary={false}
          >
            <section
              className="project-section nv-section project-section--wide nv-section--wide"
              aria-labelledby="nv-system"
            >
              <div className="project-section-body">
                <p>
                  We didn&apos;t have engineering resources or a budget, so the
                  project stayed in Figma. My teammate proposed the original
                  information architecture. I adapted it to our journey maps.
                  Those were internal planning artifacts with no engineering handoff.
                </p>
                <p>
                  We had trouble coordinating across different schedules and
                  levels of experience with design tools.{" "}
                  <strong>I created the design system from head to toe</strong> so
                  we could reuse components and spend more time on resident
                  and business-owner insights.
                </p>
              </div>
              <h3 className="project-evidence-heading" id="nv-system">What classmates noticed</h3>
              <div className="project-section-body">
                <p>
                  Other design students reviewed the homepage and search in Figma.
                  Based on their layout feedback, <strong>we matched card heights,
                  then cut tags and copy</strong> to make the cards easier to compare.
                </p>
                <p>
                  Cost, location, and event type were non-negotiable. Time-sensitive
                  statuses came first. “Going Fast” reflected remaining availability.
                  “Popular” was meant to compare tickets booked across events in the
                  same time frame. I didn&apos;t wire that logic into React.
                </p>
                <p className="nv-system-proof-links">
                  <Link href="/work/navi/demo">Compare the cards</Link>
                  <Link href="/work/navi/system">Explore the design system</Link>
                </p>
              </div>
              <ProjectEvidenceDisclosure summary="Explore the homepage layout">
                <CompositionStrip />
              </ProjectEvidenceDisclosure>
            </section>

            <section
              className="project-section nv-section project-section--wide nv-section--wide"
              aria-labelledby="nv-screens"
            >
              <h3 className="project-evidence-heading" id="nv-screens">From Figma to a working reservation</h3>
              <div className="project-section-body">
                <p>
                  Our functional Figma prototype included a booking widget and a
                  profile of the event host. I had plans for group event coordination,
                  but I was comfortable with that as a V1.
                </p>
                <p>
                  After the semester, <strong>I rebuilt the system in React and TypeScript
                  on my own.</strong> I wanted to see how it held up from
                  search through confirmation.
                </p>
              </div>
              <NaviDemoEmbed />
            </section>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[4]}
            index={5}
            total={chapters.length}
            variant="navi"
          >
            <div className="project-section nv-section nv-closing">
              <div className="project-section-body">
                <p>
                  The semester ended before we could test Learn, Plan, Go or
                  booking. <strong>I still need to test the React demo with
                  visitors and local hosts.</strong>
                </p>
                <p>
                  I’d ask someone to find a cooking class in Astoria without
                  naming the bakery. Before they reserve, I’d ask them to tell
                  me the price and who’s hosting.
                </p>
                <p>
                  I could see NYC Tourism as a future partner. We spoke during
                  the project, but that partnership hasn&apos;t happened.
                </p>
              </div>
              <div className="nv-validation-ledger">
                <section aria-labelledby="nv-current-rebuild">
                  <h3 id="nv-current-rebuild">Working now</h3>
                  <ul>
                    <li>Editable components</li>
                    <li>Neighborhood exploration and filters</li>
                    <li>Individual reservations</li>
                  </ul>
                </section>
                <section aria-labelledby="nv-next-research">
                  <h3 id="nv-next-research">Next research</h3>
                  <ul>
                    <li>Deeper Learn pages</li>
                    <li>Local host and business onboarding</li>
                    <li>Group reservations with friends</li>
                  </ul>
                </section>
              </div>
              <div id="nv-scope" className="nv-closing-links" aria-label="Explore the working Navi demo">
                <Link href="/work/navi/demo">Open the demo</Link>
                <Link href="/work/navi/system">View the design system</Link>
              </div>
            </div>
          </ProjectChapter>
        </div>
      </div>

      <ProjectWorkJump currentSlug="navi" projects={allProjects} />
      <NaviAnimReady />
    </ReaderShell>
  );
}
