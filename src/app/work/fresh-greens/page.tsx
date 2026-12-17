import "../julius-chapters.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommandIcon } from "@/components/myles-97/command-icon";
import { ExpandableImage } from "@/components/expandable-image";
import styles from "./route-studies.module.css";
import { LeadMedia } from "@/components/lead-media";
import { sampleZoneDrive } from "@/lib/fresh-greens/daylight-captures";
import { LeadVideo } from "@/components/lead-video";
import { ReaderShell } from "@/components/myles-97/reader-shell";
import { ProjectOpeningFacts } from "@/components/project-opening-facts";
import { RecruiterCut } from "@/components/recruiter-cut";
import { TransitionLink } from "@/components/transition-link";
import { ProjectToc } from "@/components/project-toc";
import { ProjectChapter } from "@/components/project-chapter";
import { ProjectWorkJump } from "@/components/project-work-jump";
import { ProjectEvidenceDisclosure } from "@/components/project-evidence-disclosure";
import { ArchitectureDiagram } from "@/components/fresh-greens";
import { DepartureReminderEvidence } from "@/components/fresh-greens/departure-reminder-evidence";
import { WelcomeIllustrationMotion } from "@/components/fresh-greens/welcome-illustration-motion";
import { InterviewFindings } from "@/components/fresh-greens/interview-findings";
import { RouteLightSample } from "@/components/fresh-greens/route-light-sample";
import { RoadsExample } from "@/components/fresh-greens/roads-example";
import { EarlyProductWalkthrough } from "@/components/fresh-greens/early-product-walkthrough";
import { GreenBookPalette, OnboardingGallery } from "@/components/fresh-greens/visual-origins";
import origins from "@/components/fresh-greens/visual-origins.module.css";
import { PivotJourney } from "@/components/fresh-greens/pivot-journey";
import { PulledOverJourney } from "@/components/fresh-greens/pulled-over-journey";
import {
  ModerationPath,
  ReportRouteInfluenceEvidence,
} from "@/components/fresh-greens/route-decision-evidence";
import { getProjectBySlug, getPublishedProjects } from "@/lib/content";
import { CASE_STUDY_CHAPTERS } from "@/lib/project-chapters";
import { createRouteMetadata } from "@/lib/site-config";

const chapters = CASE_STUDY_CHAPTERS["fresh-greens"];
const freshGreensProof = {
  source: "iOS prototype",
  label: "Compare Weeksville routes",
  href: "#fg-app-walkthrough",
};

export const metadata: Metadata = createRouteMetadata({
  title: "Fresh Greens",
  description:
    "Fresh Greens is a working React Native navigation prototype for Black drivers, based on interviews with six Black drivers across the South.",
  path: "/work/fresh-greens",
  image: "/og/fresh-greens",
  type: "article",
});

export default async function FreshGreensPage() {
  const project = await getProjectBySlug("fresh-greens");
  if (!project || project.status !== "published") {
    notFound();
  }

  const allProjects = await getPublishedProjects();

  return (
    <ReaderShell slug="fresh-greens" title="Fresh Greens" className="fg-page">
      <nav className="project-topbar" aria-label="Breadcrumb">
        <TransitionLink href="/#work">
          <span aria-hidden="true">←</span>
          Projects
        </TransitionLink>
      </nav>

      {/* ── Hero ─────────────────────────────────────── */}
      <div className="case-frontispiece">
        <section className="hero project-hero fg-hero" aria-labelledby="fg-title">
          <p className="fg-eyebrow">Product design + engineering · 2025–2026</p>
          <h1 id="fg-title" className="project-hero-title fg-title">
            Fresh Greens
          </h1>
          <p className="project-hero-lede fg-lede">
            Inspired by the Green Book, I built a navigation prototype for Black drivers. Before you leave, you can compare drive times, daylight, and reports from other drivers.
          </p>
        </section>
        <LeadMedia
          cover="/projects/fresh-greens/opening-1280.webp"
          smallCover="/projects/fresh-greens/opening-640.webp"
          alt="Fresh Greens welcome screen on a phone, with an illustrated Black driver at sunrise."
          width={1280}
          height={1005}
          presentation="fresh-greens"
        >
          <WelcomeIllustrationMotion />
        </LeadMedia>
        <ProjectOpeningFacts
          role="Solo, design and engineering"
          goal="Compare routes before leaving and get help on the road."
          outcome="Working React Native prototype across 26+ screens. After I fixed search at my thesis show, visitors found their addresses without help."
          proof={freshGreensProof}
        />
      </div>
      <RecruiterCut
        timeline="Sep 2025 – Jun 2026"
        tools="Figma, Illustrator, Claude, React Native, Expo, TypeScript, Supabase"
        moves={[]}
      />

      <div className="case-book">
        <aside className="book-index" aria-label="Chapter index">
          <ProjectToc sections={chapters} readingEndId="fg-scope" trackHeadingOffset />
        </aside>
        <div className="book-pages">
          <ProjectChapter
            entry={chapters[0]}
            index={1}
            total={chapters.length}
            variant="fresh-greens"
          >
            <div className="project-section fg-section fg-section--wide">
              <div className="project-section-body">
                <p>
                  In 1936, Victor H. Green published <a className="case-source-link" href="https://www.loc.gov/item/2016298176/" aria-label="The Negro Motorist Green Book, 1946 edition at the Library of Congress"><cite>The Negro Motorist Green Book</cite></a>.
                  Under Jim Crow, Black travelers used it to find places where they
                  could eat, get gas, or stay the night. What stayed with me was how
                  much it mattered to know those things{" "}<strong>before setting out.</strong>
                </p>
                <p>
                  I moved from Brooklyn to South Jersey as a kid. On late drives home from Cape May, some backroads had Confederate flags and patchy reception. I’d slow down and wonder where
                  I could go if the car broke down. My map could tell me when I’d get
                  home. I wanted to know what the drive home would be like.
                </p>
              </div>
              <EarlyProductWalkthrough />
            </div>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[1]}
            index={2}
            total={chapters.length}
            variant="fresh-greens"
          >
            <div className="project-section fg-section fg-section--wide">
              <dl className={origins.participants} aria-label="Interview participants">
                <div><dt>Who I spoke with</dt><dd>Six Black drivers of different genders</dd></div>
                <div><dt>Where they drove</dt><dd>Across the South</dd></div>
                <div><dt>Age range</dt><dd>19 to 34</dd></div>
              </dl>
              <div className="project-section-body">
                <p>
                  I asked each driver to walk me through a trip they knew well. Some remembered
                  their parents taking the long way to stay on familiar roads or{" "}<strong>leaving
                  before sunrise to get there before dark.</strong>
                </p>
              </div>
              <figure className={origins.quote}>
                <blockquote>“If they showed the gradient of light, like it’s bright where you are and dark where you arrive.”</blockquote>
                <figcaption>Driver interviewed for Fresh Greens</figcaption>
              </figure>
              <div className="project-section-body">
                <p>I used the route line to show where you’d be when the sun went down.</p>
              </div>
              <section
                id="fg-backroads"
                className="fg-trip-example project-proof-target"
                tabIndex={-1}
                aria-labelledby="fg-backroads-title"
                data-evidence-proof="fresh-greens-backroads"
                data-evidence-role="supporting"
                data-evidence-kind="interaction"
                data-evidence-chapter="fg-research"
              >
                <RoadsExample />
              </section>
              <div className="project-section-body">
                <p>
                  What stuck with me was how much joy people got out of the drive itself.
                  They talked about the music they played on the way to see family and the
                  excitement of finding a new restaurant. I wanted that sense of discovery
                  in Fresh Greens, so I put <strong>local recommendations on the home screen</strong>.
                </p>
              </div>
              <InterviewFindings />
            </div>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[2]}
            index={3}
            total={chapters.length}
            variant="fresh-greens"
          >
            <section className="project-section fg-section fg-section--wide">
              <div className="project-section-body">
                <p>
                  I first tried adding Fresh Greens to Google Maps. When I showed
                  it to my thesis advisor, Google’s suggested route still stood out most.
                  I kept the familiar search and directions but built a separate app to{" "}<strong>compare routes by daylight.</strong>{" "}
                  <a className="case-source-link" href={freshGreensProof.href}>See the route screen</a>.
                </p>
              </div>
              <PivotJourney />
              <div className="project-section-body">
                <p>I could show drivers how much of the trip they’d spend in daylight. I couldn’t tell them which route was safest.</p>
              </div>
              <div className={styles.daylight}>
                <div className={styles.key}>
                  <h3>Daylight on the drive</h3>
                  <p>
                    I paired each color with a line pattern so
                    drivers wouldn’t have to rely on color alone.
                  </p>
                  <ul role="list">
                    <li>
                      <RouteLightSample phase="daylight" />
                      Daylight
                    </li>
                    <li>
                      <RouteLightSample phase="dusk" />
                      Dusk
                    </li>
                    <li>
                      <RouteLightSample phase="night" />
                      After dark
                    </li>
                  </ul>
                  <h3 className={styles.zoneHeading}>Entering a zone</h3>
                  <p>
                    You can’t always change course. I made the speed limit sign match
                    the yellow zone marker so you’d have a second cue.
                  </p>
                  <dl className={styles.signs} aria-label="Speed limit sign colors">
                    <div><dt>In the zone</dt><dd aria-label="Yellow, 25 miles per hour">25</dd></div>
                    <div><dt>After leaving</dt><dd aria-label="White, 25 miles per hour">25</dd></div>
                  </dl>
                </div>
                <figure
                  className="fg-en-route-video"
                  data-evidence-proof="fresh-greens-en-route-video"
                  data-evidence-role="dominant"
                  data-evidence-kind="interaction"
                  data-evidence-chapter="fg-design"
                >
                  <LeadVideo
                    clip={sampleZoneDrive + ".mp4"}
                    poster={sampleZoneDrive + ".webp"}
                    width={1290}
                    height={2796}
                    alt="Simulated drive to Weeksville Heritage Center. The map follows the car along Utica Avenue. The map key opens and closes. As the car leaves a sample caution zone, the speed limit sign changes from yellow to white and still reads 25."
                  />
                  <figcaption className="fg-safety-visual-caption">
                    A sample caution zone on a simulated Weeksville drive.
                  </figcaption>
                </figure>
              </div>
              <section className={styles.overlap} aria-labelledby="fg-overlap-title">
                <div className={origins.reasoning}>
                  <h3 id="fg-overlap-title">Why I dropped the second outline on the map</h3>
                  <p>
                    I tried solid and dashed outlines to rank two warnings on the same stretch of road.
                    I couldn’t see how calling one secondary would change what a driver did next.
                    I wanted drivers to see what was nearby and still catch their next turn.
                  </p>
                </div>
                <div
                  className={styles.sketches}
                  data-evidence-proof="fresh-greens-zone-sketch"
                  data-evidence-role="supporting"
                  data-evidence-kind="comparison"
                  data-evidence-chapter="fg-design"
                >
                  <figure>
                    <div className={origins.plate}>
                      <ExpandableImage
                        src="/projects/fresh-greens/process/overlap-sketch.png"
                        width={530}
                        height={904}
                        sizes="(max-width: 640px) 42vw, 290px"
                        alt="Original sketch with solid and dashed borders around the same stretch of road."
                      />
                      <span className={origins.openIcon}><CommandIcon name="enlarge" /></span>
                    </div>
                    <figcaption><strong>Original sketch</strong>Two overlapping zones</figcaption>
                  </figure>
                  <figure>
                    <div className={origins.plate}>
                      <ExpandableImage
                        src="/projects/fresh-greens/process/en-route-wireframe.png"
                        width={1560}
                        height={3376}
                        sizes="(max-width: 640px) 42vw, 240px"
                        alt="Figma wireframe with directions for South Cedar Street and one alert about increased police activity."
                      />
                      <span className={origins.openIcon}><CommandIcon name="enlarge" /></span>
                    </div>
                    <figcaption><strong>Figma exploration</strong>A single alert below the map</figcaption>
                  </figure>
                </div>
              </section>
              <ProjectEvidenceDisclosure summary="Scheduling a departure reminder">
                <DepartureReminderEvidence />
              </ProjectEvidenceDisclosure>
            </section>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[3]}
            index={4}
            total={chapters.length}
            variant="fresh-greens"
          >
            <section className="project-section fg-section fg-section--wide">
              <GreenBookPalette />
              <OnboardingGallery />
            </section>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[4]}
            index={5}
            total={chapters.length}
            variant="fresh-greens"
          >
            <section className="project-section fg-section fg-section--wide">
              <div className="project-section-body">
                <p>
                  <strong>I ask “Are you armed?” first.</strong>{" "}The guidance depends on the answer and the state the driver’s in.
                  I didn&apos;t want someone scrolling during a stop to find what applied.
                </p>
              </div>
              <PulledOverJourney />
              <div className="project-section-body">
                <p>
                  I haven&apos;t tested this flow with drivers yet.
                </p>
              </div>
            </section>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[5]}
            index={6}
            total={chapters.length}
            variant="fresh-greens"
          >
            <div className="project-section fg-section fg-section--wide">
              <div className="project-section-body">
                <p>
                  When you compare routes during a drive,{" "}<strong>one report near a route can add a Community flag.</strong>{" "}
                  You see the same flag whether one person or several reported a concern.
                  You can’t tell from the flag whether anyone reviewed it.
                </p>
              </div>
              <ReportRouteInfluenceEvidence />
              <ProjectEvidenceDisclosure summary="How reports are reviewed">
                <ModerationPath />
              </ProjectEvidenceDisclosure>
              <ProjectEvidenceDisclosure summary="See how the data reaches route scoring">
                <ArchitectureDiagram />
              </ProjectEvidenceDisclosure>
            </div>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[6]}
            index={7}
            total={chapters.length}
            variant="fresh-greens"
          >
            <div className="project-section fg-section">
              <div
                className="project-section-body"
                data-evidence-proof="fresh-greens-address-retry"
                data-evidence-role="dominant"
                data-evidence-kind="outcome-note"
                data-evidence-chapter="fg-scope"
              >
                <p>
                  At my thesis show, I watched people switch routes and see the daylight
                  change before tapping Go. Some got stuck trying to look up a home address.
                </p>
                <p>
                  My address was already in Recent, so I’d missed that search only worked
                  for place names. I pulled out my laptop and added street addresses to search.{" "}<strong>When they tried again a few minutes later, they found
                  their addresses without help.</strong>
                </p>
                <p>
                  Everyone I interviewed was under 35. Next, I’d ask{" "}<strong>Black drivers
                  55 and older</strong>{" "}to choose between two routes home. I want to know
                  if they see a Community flag and assume someone verified the report.
                </p>
              </div>
            </div>
          </ProjectChapter>
        </div>
      </div>

      <ProjectWorkJump currentSlug="fresh-greens" projects={allProjects} />
    </ReaderShell>
  );
}
