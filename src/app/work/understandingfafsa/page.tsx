import "../julius-chapters.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsletterAuditExcerpts } from "@/components/newsletter-audit-excerpts";
import { ColorPalette } from "@/components/color-palette";
import { CaseOpeningMotion } from "@/components/case-opening-motion";
import { LeadMedia } from "@/components/lead-media";
import { ReaderShell } from "@/components/myles-97/reader-shell";
import { ProjectChapter } from "@/components/project-chapter";
import { ProjectOpeningFacts } from "@/components/project-opening-facts";
import { RecruiterCut } from "@/components/recruiter-cut";
import { TransitionLink } from "@/components/transition-link";
import { ProjectToc } from "@/components/project-toc";
import { ProjectWorkJump } from "@/components/project-work-jump";
import { ProjectEvidenceDisclosure } from "@/components/project-evidence-disclosure";
import {
  BeforeAfterPhones,
  FigmaMailchimpPair,
  LockedSwappableView,
  NewsletterComposer,
  TemplateSwitcher,
} from "@/components/understandingfafsa";
import { getProjectBySlug, getPublishedProjects } from "@/lib/content";
import { CASE_STUDY_CHAPTERS } from "@/lib/project-chapters";
import { createRouteMetadata } from "@/lib/site-config";

const UF_DESCRIPTION =
  "I redesigned UnderstandingFAFSA’s weekly financial aid newsletter to match its new website and built the templates in Mailchimp.";
const chapters = CASE_STUDY_CHAPTERS.understandingfafsa;
const understandingFafsaProof = {
  label: "Build a newsletter",
  href: "#uf-composer",
  source: "Portfolio demo",
};

const UF_COLORS = [
  "#be5abf",
  "#164f73",
  "#82c5fb",
  "#f2b544",
  "#f26938",
  "#2fac38",
  "#6d2161",
  "#2788c1",
  "#48d1c7",
  "#004aad",
  "#e572e4",
  "#7100bf",
];

export const metadata: Metadata = createRouteMetadata({
  title: "UnderstandingFAFSA",
  description: UF_DESCRIPTION,
  path: "/work/understandingfafsa",
  image: "/og/understandingfafsa",
  type: "article",
});

export default async function UnderstandingFafsaPage({ searchParams }: {
  searchParams?: Promise<{ opening?: string }>;
}) {
  // Preview-only alternative: compare the composition with a wider stacked lede.
  const opening = process.env.VERCEL_ENV !== "production" &&
    (await searchParams)?.opening === "wide" ? "wide" : "split";
  const project = await getProjectBySlug("understandingfafsa");
  if (!project || project.status !== "published") {
    notFound();
  }

  const allProjects = await getPublishedProjects();

  return (
    <ReaderShell
      slug="understandingfafsa"
      title="UnderstandingFAFSA"
      className="uf-page"
    >
      <nav className="project-topbar" aria-label="Breadcrumb">
        <TransitionLink href="/#work">
          <span aria-hidden="true">←</span>
          Projects
        </TransitionLink>
      </nav>

      <div className="case-frontispiece">
        <section className="hero project-hero uf-hero" aria-labelledby="uf-title" data-opening={opening}>
          <p className="uf-eyebrow">Product design · 2025–present</p>
          <h1 id="uf-title" className="project-hero-title uf-title">
            Understanding<wbr />FAFSA
          </h1>
          <p className="project-hero-lede uf-lede">
            {project?.summary ?? UF_DESCRIPTION}
          </p>
        </section>
        <LeadMedia
          cover="/projects/understandingfafsa/opening-1280.webp"
          smallCover="/projects/understandingfafsa/opening-640.webp"
          alt="Two phone mockups showing blue and orange UnderstandingFAFSA newsletter templates."
          width={1280}
          height={1111}
          presentation="story"
        >
          <CaseOpeningMotion variant="newsletter" />
        </LeadMedia>
        <ProjectOpeningFacts
          role="Product Designer"
          goal="Help readers spot deadlines and policy changes on their phones. Give Kim a template she can update on her own each week."
          outcome="Kim, the founder, edits the newsletter herself and has sent about 20 issues."
          proof={understandingFafsaProof}
        />
      </div>
      <RecruiterCut
        timeline="February 2025 – Ongoing"
        tools="Figma, Mailchimp"
        moves={[]}
      />

      <div className="case-book">
        <aside className="book-index" aria-label="Chapter index">
          <ProjectToc sections={chapters} trackHeadingOffset />
        </aside>
        <div className="book-pages">
          <ProjectChapter
            entry={chapters[0]}
            index={1}
            total={chapters.length}
            variant="understandingfafsa"
          >
            <div className="project-section uf-section uf-section--comparison">
              <div className="project-section-body">
                <p>
                  Kim was concerned about falling open rates.{" "}
                  <strong>Most readers opened the newsletter on their phones.</strong>{" "}
                  In the issues I reviewed, long stretches of text made it hard
                  to find a deadline or a link to a guide.
                </p>
                <p>
                  By the time Kim had the stories and the editor’s corrections,
                  she had a short window to get the newsletter out. She was a
                  Mailchimp pro, so I wanted her to be able to{" "}
                  <strong>move a story to the top of the issue</strong> without
                  opening Figma or editing HTML.
                </p>
              </div>
              <BeforeAfterPhones />
            </div>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[1]}
            index={2}
            total={chapters.length}
            variant="understandingfafsa"
          >
            <div className="project-section uf-section">
              <div className="project-section-body">
                <p>
                  Another designer and I <strong>reviewed more than 120 newsletters.</strong>{" "}
                  I kept coming back to Snacks because the writing felt lively and
                  the color made it easy to scan. HubSpot gave me the idea to use
                  dividers to signal a change of topic.
                </p>
                <p>
                  We worked with Kim on the copy and layout.{" "}
                  <strong>I owned the final visual design.</strong> Kim chose the
                  required sections, colors, and typefaces and had final approval.
                  In her words, <q>Add some pizzazz.</q>
                </p>
              </div>
              <NewsletterAuditExcerpts />
            </div>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[2]}
            index={3}
            total={chapters.length}
            variant="understandingfafsa"
            showSummary={false}
          >
            <div className="project-section uf-section project-section--wide uf-section--wide">
              <div className="project-section-body">
                <p>
                  I kept the header, footer, spacing, type, and dividers in place.
                  Kim could <strong>swap out headlines, images, and links</strong>{" "}
                  and rearrange the stories each week.
                </p>
              </div>
              <LockedSwappableView />
              <div className="project-section-body">
                <p>
                  I made a welcome email, a weekly newsletter, and a shorter
                  version for event invites and recaps, with three color themes
                  from the brand palette. You can compare the weekly newsletter
                  and an event invitation below.
                </p>
              </div>
              <TemplateSwitcher />
            </div>

            <NewsletterComposer />
            <ProjectEvidenceDisclosure summary="View the full color palette">
              <ColorPalette colors={UF_COLORS} />
            </ProjectEvidenceDisclosure>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[3]}
            index={4}
            total={chapters.length}
            variant="understandingfafsa"
          >
            <div className="project-section uf-section uf-section--comparison">
              <div className="project-section-body">
                <p>
                  I thought I could bring the layout straight from Figma into
                  Mailchimp. When Kim, the other designer, the editor, and I
                  checked practice sends on mobile and desktop, we saw that
                  Gmail cut off the bottom of one email.
                </p>
                <p>
                  Matching the spacing in Figma had pushed the HTML over Gmail’s
                  102 KB limit.{" "}
                  <strong>I rebuilt the sections with simpler Mailchimp blocks</strong>{" "}
                  so we could keep all the content.
                </p>
                <p>
                  In dark mode, the artwork sat in white boxes. I removed the
                  backgrounds in Photoshop.
                </p>
                <p>
                  The illustrations were hard to recreate in Mailchimp. I still
                  wanted the dividers to have some personality, so{" "}
                  <strong>I used Mailchimp’s in-app dividers</strong> instead of
                  drawing a new illustration every time.
                </p>
              </div>
              <FigmaMailchimpPair />
            </div>
          </ProjectChapter>

          <ProjectChapter
            entry={chapters[4]}
            index={5}
            total={chapters.length}
            variant="understandingfafsa"
          >
            <div className="project-section uf-section">
              <div className="project-section-body">
                <p>
                  <strong>Kim has sent about 20 issues since the redesign.</strong>{" "}
                  She edits the newsletter herself each week and usually comes
                  back to me when she needs a section we haven’t built yet.
                </p>
                <p>
                  For her counselor toolkit, Kim wanted more illustrations and
                  a few extra sections. Once I built those in Mailchimp, she
                  could reuse them herself.
                </p>
                <p>
                  The first issue with the new design went out on November 4, 2025.
                  Mailchimp reported a 52.6% open rate, excluding opens from Apple
                  Mail Privacy Protection.
                </p>
              </div>
            </div>
          </ProjectChapter>
        </div>
      </div>

      <ProjectWorkJump currentSlug="understandingfafsa" projects={allProjects} />
    </ReaderShell>
  );
}
