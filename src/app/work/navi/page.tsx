import type { Metadata } from "next";
import { Jost, Lato } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "../julius-chapters.css";
import "../../styles/navi-minisite.css";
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
  HeatmapExplorer,
  HeuristicInsightCards,
  NaviActivityExample,
  NaviAnimReady,
  NaviCardRow,
  SurveyResponseChart,
} from "@/components/navi";
import { ExperienceCard } from "@/components/navi/demo/ExperienceCard";
import { getExperienceBySlug } from "@/lib/navi/demo-data";
import { NaviDemoEmbed } from "@/components/navi-demo-embed";
import { GuideSample } from "@/components/navi/guide-sample";
import { NaviResearchArtifacts } from "@/components/navi/research-artifacts";
import { getProjectBySlug, getPublishedProjects } from "@/lib/content";
import { NAVI_SURVEY_META } from "@/lib/navi-survey-data";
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
const pastryClass = getExperienceBySlug("astoria-greek-baking");
const naviProof = {
  label: "Try the booking flow",
  href: "/work/navi/demo",
};

const NAVI_DESCRIPTION =
  "My team designed Navi to help visitors find and book activities with local businesses in New York. I later built the demo in React.";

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
            Our first idea was a heatmap of Manhattan. You’d still get off
            the train wondering what to do there.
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
          role="UI/UX designer. I built our design system."
          goal="Help visitors book local activities in NYC."
          outcome="We prototyped Navi in Figma. I built the React demo on my own."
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
            <section className="project-section nv-section nv-section--wide" aria-labelledby="nv-heatmap">
              <div className="project-section-body">
                <p>
                  Our studio brief on regenerative tourism asked how visitors could
                  support local businesses, artisans, and longtime residents in New York.
                </p>
                <p>
                  I wanted you to be able to look for <strong>a cooking class in
                  Astoria</strong> and come across a bakery you’d never heard of.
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
                  <p>Pick a date and reserve a spot. You’ll see a sample
                  confirmation without being charged.</p>
                  <Link id="nv-booking" href="/work/navi/demo/search?q=cooking+in+Astoria&via=pastry">
                    See results for “cooking in Astoria” <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
              <h3 className="project-evidence-heading" id="nv-heatmap">Our first prototype</h3>
              <div className="project-section-body">
                <p>
                  The idea was to point you somewhere less crowded. We didn’t
                  have live data on where tourists were going, so{" "}
                  <strong>we chose which neighborhoods to highlight.</strong>
                </p>
              </div>
              <HeatmapExplorer />
            </section>
          </ProjectChapter>

          <ProjectChapter entry={chapters[1]} index={2} total={chapters.length} variant="navi">
            <section className="project-section nv-section nv-section--audit" aria-labelledby="nv-research">
              <div className="project-section-body">
                <p>
                  We started by comparing notes as New Yorkers. Sometimes the next
                  stop is just a few blocks or a train ride away.
                </p>
                <p>
                  <strong>I surveyed 14 NYC residents through Google Forms.</strong>{" "}
                  Ten were graduate students and four were working professionals.
                </p>
                <p>
                  When I asked how they decided where to go, <strong>13 of 14
                  picked social media</strong> and nine picked recommendations
                  from friends. They could choose both.
                </p>
                <p>
                  I sent a separate questionnaire to two local businesses.
                  I heard how hard it was to reach visitors outside of social
                  media and get them to come back.
                </p>
                <p>
                  When I spoke with NYC Tourism, I realized how much regenerative
                  work was already happening across the city. I wanted to know
                  how visitors would find it.
                </p>
              </div>
              <ProjectEvidenceDisclosure summary="What concerned residents about tourism">
                <SurveyResponseChart />
                <p>
                  Residents also mentioned rising costs and the displacement of
                  local businesses.
                </p>
                <p className="nv-survey-note">{NAVI_SURVEY_META.source}.</p>
              </ProjectEvidenceDisclosure>
              <h3 className="project-evidence-heading" id="nv-research">From research to three archetypes</h3>
              <div className="project-section-body">
                <p>
                  I based these trips on our conversations, the survey, and our
                  team’s review of six travel platforms. We hadn’t tested these
                  scenarios with visitors.
                </p>
              </div>
              <NaviResearchArtifacts />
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
                  You could search by activity and neighborhood. I used{" "}
                  <strong>Learn, Plan, Go</strong> to help you decide if an
                  activity was worth the trip.
                </p>
              </div>
              <figure className="nv-field-guide" aria-label="Learn, Plan, Go">
                <figcaption><strong>A carriage ride through Prospect Park</strong></figcaption>
                <ol>
                  <li><h4>Learn</h4><GuideSample stage="Learn" />
                    <p>Knowing a little about the neighborhood, the ride, and the host
                    could help you feel less like a fish out of water.</p>
                  </li>
                  <li><h4>Plan</h4><GuideSample stage="Plan" />
                    <p>Plan is supposed to help someone, well, plan. I wanted to show
                    what to bring and how the business breaks down the price.</p>
                  </li>
                  <li><h4>Go</h4><GuideSample stage="Go" />
                    <p>I pictured walking and transit directions to the park from
                    wherever you were.</p>
                  </li>
                </ol>
              </figure>
              <div className="project-section-body">
                <p>
                  In Figma, booking with the host was separate. My demo lists
                  travel options. I haven’t built live directions or the full
                  cost breakdown yet.
                </p>
              </div>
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
                  My teammate proposed the original information architecture.
                  I adjusted it to fit the trips I’d mapped out. We didn’t have
                  an engineer or a budget, so our studio project stayed in Figma.
                </p>
                <p>
                  We had different schedules, and some of us knew Figma better
                  than others. <strong>I created the design system from head to toe</strong> so we could reuse components and focus on what
                  residents and business owners told us.
                </p>
              </div>
              <h3 className="project-evidence-heading" id="nv-system">What classmates noticed</h3>
              <div className="project-section-body">
                <p>
                  Other design students reviewed the homepage and search in Figma.
                  Based on their layout feedback, <strong>we made the cards the
                  same height</strong> and trimmed the tags and copy. The activity,
                  location, and price still mattered most to me.
                </p>
              </div>
              {/* Team Figma file nYimRBXiOSyDbTfAJ4gk8G, rows 2395:21700 and 2333:36680. */}
              <div className="nv-card-comparison">
                <figure>
                  <figcaption>
                    <strong>Reviewed by classmates</strong>
                    Chinatown’s $52 price overlaps the bottom edge.
                  </figcaption>
                  <NaviCardRow
                    src="/projects/navi/cards-draft.jpg"
                    subject="chinatown"
                    title="Draft cards"
                    alt="The $52 and $94 prices sit at different heights. The tapestry title ends in “Weaving Class.”"
                  />
                </figure>
                <figure>
                  <figcaption>
                    <strong>After feedback</strong>
                    The prices line up. The two-line limit cuts off “Weaving Class.”
                  </figcaption>
                  <NaviCardRow
                    src="/projects/navi/cards-revised.jpg"
                    subject="weaving"
                    title="Revised cards"
                    alt="The $52 price now fits. The tapestry title cuts off after “in a Fun.”"
                  />
                </figure>
              </div>
              <NaviActivityExample>
                {pastryClass && (
                  <>
                    <div className="project-section-body">
                      <p>
                        In React, <strong>I gave the activity type its own label.</strong>{" "}
                        “Cooking” stays visible even if the full title doesn’t fit.
                      </p>
                    </div>
                    <div className="nv-ui nv-feed">
                      {/* Native history restores the reader even after a same-page fragment jump. */}
                      <ExperienceCard
                        navigation="document"
                        experience={pastryClass}
                        href={`/work/navi/demo/experience/${pastryClass.slug}?via=card`}
                      />
                    </div>
                  </>
                )}
                <div className="project-section-body">
                  <p>
                    “Going Fast” would take priority when spots ran low. “Popular”
                    would compare ticket sales across events over the same period.
                    I set the labels by hand in the demo.
                  </p>
                  <p className="nv-system-proof-links">
                    <Link id="nv-listings" href="/work/navi/demo?via=listings">Browse demo listings</Link>
                    <Link id="nv-library" href="/work/navi/system?via=library">Explore the design system</Link>
                  </p>
                </div>
              </NaviActivityExample>
              <ProjectEvidenceDisclosure summary="What I noticed in a later Airbnb audit">
                <div className="nv-audit" id="nv-airbnb">
                  <p>
                    For a separate assignment in fall 2025, I evaluated Airbnb with
                    Kaori Ogawa and Amy Zhang using Nielsen’s ten heuristics.
                  </p>
                  <HeuristicInsightCards />
                </div>
              </ProjectEvidenceDisclosure>
            </section>

            <section
              className="project-section nv-section project-section--wide nv-section--wide"
              aria-labelledby="nv-screens"
            >
              <h3 className="project-evidence-heading" id="nv-screens">From Figma to a working reservation</h3>
              <div className="project-section-body">
                <p>
                  In Figma, I was comfortable starting with a host profile and
                  a booking widget for one person. I still wanted friends to
                  book together.
                </p>
                <p>
                  After the semester, <strong>I rebuilt the system in React and TypeScript
                  on my own.</strong>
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
                  The semester ended before we could test the Learn, Plan, Go
                  guide or the booking flow. <strong>I still need to test the React demo
                  with visitors and local hosts.</strong>
                </p>
                <p>
                  I’d ask someone to find a cooking class in Astoria without
                  naming the bakery. Before they book, I’d ask who’s teaching
                  it and what they expect to pay.
                </p>
                <p>
                  I don’t think we ever settled on how to rank the results.
                  I’d be curious to see which businesses people find.
                </p>
              </div>
              <div className="nv-validation-ledger">
                <section aria-labelledby="nv-current-rebuild">
                  <h3 id="nv-current-rebuild">Working now</h3>
                  <ul>
                    <li>Reusable components</li>
                    <li>Neighborhood search</li>
                    <li>Activity and language filters</li>
                    <li>Sample reservations for one</li>
                  </ul>
                </section>
                <section aria-labelledby="nv-next-research">
                  <h3 id="nv-next-research">What I’d explore</h3>
                  <ul>
                    <li>More neighborhood guides</li>
                    <li>How hosts list activities</li>
                    <li>Group bookings</li>
                    <li>A possible partnership with NYC Tourism</li>
                  </ul>
                </section>
              </div>
              <div id="nv-scope" className="nv-closing-links" aria-label="Explore the working Navi demo">
                <Link id="nv-closing-demo" href="/work/navi/demo?via=closing-demo">Open the demo</Link>
                <Link id="nv-closing-system" href="/work/navi/system?via=closing-system">View the design system</Link>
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
