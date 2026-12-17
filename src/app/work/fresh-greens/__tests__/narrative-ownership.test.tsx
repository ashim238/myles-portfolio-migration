import type { ReactNode } from "react";
import { fireEvent, render, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/lib/content";
import { CASE_STUDY_CHAPTERS } from "@/lib/project-chapters";

const getProjectBySlug = vi.fn();
const getPublishedProjects = vi.fn();

vi.mock("@/lib/content", () => ({
  getProjectBySlug: (slug: string) => getProjectBySlug(slug),
  getPublishedProjects: () => getPublishedProjects(),
}));

vi.mock("@/components/site-nav", () => ({
  SiteNav: () => <nav aria-label="Primary" />,
}));
vi.mock("@/components/transition-link", () => ({
  TransitionLink: ({
    children,
    href,
  }: {
    children: ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>,
}));
vi.mock("@/components/project-toc", () => ({
  ProjectToc: () => <nav data-testid="project-toc" />,
}));
vi.mock("@/components/project-work-jump", () => ({
  ProjectWorkJump: () => <nav data-testid="project-work-jump" />,
}));
vi.mock("@/components/lead-media", () => ({
  LeadMedia: () => <figure data-testid="lead-media" />,
}));
vi.mock("@/components/expandable-image", () => ({
  ExpandableImage: ({ alt, src, previewSrc }: { alt: string; src: string; previewSrc?: string }) => (
    <span role="img" aria-label={alt} data-screen={src} data-preview={previewSrc} />
  ),
}));
vi.mock("@/components/fresh-greens", () => ({
  ArchitectureDiagram: () => <figure data-testid="architecture-diagram" />,
  PhoneFrame: ({ children }: { children: ReactNode }) => (
    <div data-testid="phone-frame">{children}</div>
  ),
  ReservedPalette: () => <figure data-testid="reserved-palette" />,
}));
vi.mock("@/components/fresh-greens/pivot-journey", () => ({
  PivotJourney: () => <figure data-testid="pivot-journey" />,
}));
vi.mock("@/components/fresh-greens/departure-reminder-evidence", () => ({
  DepartureReminderEvidence: () => (
    <figure data-testid="departure-reminder-evidence" />
  ),
}));
vi.mock("@/components/fresh-greens/route-decision-evidence", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/components/fresh-greens/route-decision-evidence")>(),
  ReportRouteInfluenceEvidence: () => (
    <figure data-testid="report-route-influence" />
  ),
}));
vi.mock("@/components/fresh-greens/pulled-over-journey", () => ({
  PulledOverJourney: () => <section data-testid="pulled-over-journey" />,
}));
vi.mock("@/components/fresh-greens/research-synthesis", () => ({
  ResearchSynthesis: () => <section data-testid="research-synthesis" />,
}));
vi.mock("@/components/fresh-greens/onboarding-illustration-sequence", () => ({
  OnboardingIllustrationSequence: () => (
    <figure data-testid="onboarding-sequence" />
  ),
}));
vi.mock("@/components/fresh-greens/token-exhibit", () => ({
  TokenExhibit: () => <figure data-testid="token-exhibit" />,
}));

import FreshGreensPage from "@/app/work/fresh-greens/page";

const project: Project = {
  slug: "fresh-greens",
  title: "Fresh Greens",
  summary: "Summary",
  role: "Product Designer",
  timeframe: "2025",
  status: "published",
  order: 1,
  tags: [],
  sections: [],
  bodyHtml: "",
};

function chapter(container: HTMLElement, id: string) {
  const heading = container.querySelector(`#${id}`);
  const owner = heading?.closest<HTMLElement>(".project-chapter");
  expect(owner, `${id} chapter`).not.toBeNull();
  return owner as HTMLElement;
}

describe("Fresh Greens rendered narrative ownership", () => {
  beforeEach(() => {
    getProjectBySlug.mockReset();
    getPublishedProjects.mockReset();
    getProjectBySlug.mockResolvedValue(project);
    getPublishedProjects.mockResolvedValue([project]);
  });

  it("gives Plan, Respond, and Trust the approved evidence", async () => {
    const { container } = render(await FreshGreensPage());
    const plan = chapter(container, "fg-design");
    const respond = chapter(container, "fg-pulled-over");
    const trust = chapter(container, "fg-trust");

    const pivot = within(plan).getByTestId("pivot-journey");
    expect(pivot.closest("details")).toBeNull();
    expect(pivot.compareDocumentPosition(plan.querySelector(".fg-en-route-video")!))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    const reminder = within(plan).getByTestId("departure-reminder-evidence").closest("details");
    expect(plan.querySelectorAll("details")).toHaveLength(1);
    expect(reminder?.querySelector("summary")).toHaveTextContent("Scheduling a departure reminder");
    expect(reminder).not.toHaveAttribute("open");
    expect(plan).not.toHaveTextContent("Portfolio revision");
    expect(plan.querySelector(".fg-en-route-video")?.closest("details")).toBeNull();
    expect(plan.querySelector(".fg-en-route-video")).toHaveAttribute("data-evidence-role", "dominant");
    expect(plan.querySelector(".fg-en-route-video")).toHaveAttribute("data-evidence-chapter", "fg-design");
    const sketch = plan.querySelector('[data-evidence-proof="fresh-greens-zone-sketch"]');
    expect(sketch?.closest("details")).toBeNull();
    expect(within(plan).getByRole("heading", { name: /second outline/ })).toBeVisible();
    expect(sketch?.querySelectorAll('[role="img"]')).toHaveLength(2);
    expect(sketch).toHaveTextContent("Original sketch");
    expect(sketch).toHaveTextContent("Figma exploration");
    expect(
      within(plan).queryByTestId("architecture-diagram"),
    ).not.toBeInTheDocument();
    expect(
      within(plan).queryByTestId("pulled-over-journey"),
    ).not.toBeInTheDocument();

    expect(
      within(respond).getByTestId("pulled-over-journey"),
    ).toBeInTheDocument();
    expect(
      within(respond).queryByTestId("pivot-journey"),
    ).not.toBeInTheDocument();

    expect(
      within(trust).getByTestId("report-route-influence"),
    ).toBeInTheDocument();
    expect(
      within(trust).queryByRole("img", { name: /report picker/i }),
    ).not.toBeInTheDocument();
    const path = within(trust).getByLabelText("How a report moves through moderation");
    expect(path.closest("details")).not.toHaveAttribute("open");
    expect(Array.from(path.querySelectorAll("h3"), node => node.textContent)).toEqual([
      "Needs review", "Compare reports", "Restore or remove",
    ]);
    expect(path).toHaveTextContent("within 500 meters or from the same device");
    expect(path).not.toHaveTextContent(/verified|Community flag/i);
    expect(trust.querySelector(".project-section-body strong")).toHaveTextContent(
      /one report near a route can add a Community flag/i,
    );
    expect(trust).toHaveTextContent("same flag whether one person or several reported a concern");
    expect(within(trust).getByTestId("architecture-diagram").closest("details")).toBeInTheDocument();
    expect(chapter(container, "fg-scope").querySelector(".fg-en-route-video")).toBeNull();
    expect(container.querySelector('a[href="#fg-app-walkthrough"]')).not.toBeNull();

    const chapters = container.querySelectorAll(".project-chapter");
    expect(chapters).toHaveLength(7);
    chapters.forEach((section, i) => {
      expect(section).toHaveAttribute("data-chapter-index", String(i + 1));
      expect(section.querySelector(".project-chapter-count")).toHaveTextContent(`${i + 1} of 7`);
    });
    expect(
      Array.from(
        container.querySelectorAll<HTMLElement>(
          ".project-chapter > header > .project-chapter-title",
        ),
        (heading) => heading.id,
      ),
    ).toEqual(
      CASE_STUDY_CHAPTERS["fresh-greens"].map((entry) => entry.id),
    );
    expect(container.querySelectorAll("#fg-pulled-over")).toHaveLength(1);
    expect(container.querySelectorAll(".project-evidence-heading")).toHaveLength(
      0,
    );
    expect(
      container.querySelector('[data-testid="research-synthesis"]'),
    ).toBeNull();
    expect(
      container.querySelector('[data-testid="onboarding-sequence"]'),
    ).toBeNull();
    expect(container.querySelector('[data-testid="token-exhibit"]')).toBeNull();
  });

  it("connects the personal origin to the three research problems", async () => {
    const { container } = render(await FreshGreensPage());
    const frame = chapter(container, "fg-problem");
    const research = chapter(container, "fg-research");

    expect(frame).toHaveTextContent("The Green Book and the drive home");
    const findings = within(research).getByRole("figure", { name: "What six drivers told me" });
    const plan = within(findings).getByRole("region", { name: "Plan" });
    const mentions = { Daylight: 6, "Police presence": 5, "Road conditions": 5, Wildlife: 3 };
    expect(within(plan).getAllByRole("listitem")).toHaveLength(4);
    for (const [condition, count] of Object.entries(mentions)) {
      expect(within(plan).getByText(condition).closest("li")).toHaveTextContent(`${count} of 6`);
    }
    const respond = within(findings).getByRole("region", { name: "Respond" });
    expect(within(respond).getByText("police encounters", { selector: "strong" })).toBeInTheDocument();
    expect(respond).not.toHaveTextContent(/\d of 6/);
    expect(within(findings).getByRole("region", { name: "Trust" }))
      .toHaveTextContent("5 of 6 asked family or friends before trusting an unfamiliar place.");
    expect(findings).toHaveTextContent("Six interviews can't represent every Black driver.");
    const participants = within(research).getByLabelText("Interview participants");
    expect(participants).toHaveTextContent("Six Black drivers of different genders");
    expect(participants).toHaveTextContent("Across the South");
    expect(participants).toHaveTextContent("19 to 34");
    expect(research.querySelector("blockquote")).toHaveTextContent("bright where you are and dark where you arrive");
    expect(research).toHaveTextContent("leaving before sunrise to get there before dark");
    expect(research).toHaveTextContent("how much joy people got out of the drive itself");
    expect(research).toHaveTextContent("local recommendations on the home screen");
    expect(frame.querySelector("#fg-app-walkthrough")).toBeInTheDocument();
    const identity = chapter(container, "fg-identity");
    expect(within(identity).getAllByRole("heading", {name: "From the book cover to the map"})).toHaveLength(1);
    expect(within(identity).getByRole("heading", {name: /three onboarding screens/i})).toBeVisible();
    expect(identity.querySelector("details")).toBeNull();
  });

  it("carries the failed concept, product constraints, and search correction through the seven chapters", async () => {
    const { container } = render(await FreshGreensPage());
    const plan = chapter(container, "fg-design");
    const respond = chapter(container, "fg-pulled-over");
    const trust = chapter(container, "fg-trust");
    const scope = chapter(container, "fg-scope");

    expect(plan).toHaveTextContent(
      "Comparing routes by daylight",
    );
    expect(plan).toHaveTextContent("I kept the familiar search and directions");
    expect(plan).toHaveTextContent("drivers wouldn’t have to rely on color alone");
    expect(plan).toHaveTextContent("what a driver did next");
    const palette = within(chapter(container, "fg-identity")).getByLabelText("Colors in the Fresh Greens app");
    for (const [label, color] of [
      ["Start a route", "#41AD49"],
      ["Onboarding background", "#326936"],
      ["Road hazard markers", "#FFCC00"],
      ["Safety shield outline", "#041E49"],
    ]) {
      expect(within(palette).getByText(label).closest("li")).toHaveTextContent(color);
    }
    const signs = within(plan).getByLabelText("Speed limit sign colors");
    expect(Array.from(signs.querySelectorAll("dt"), label => label.textContent)).toEqual([
      "In the zone", "After leaving",
    ]);
    expect(Array.from(signs.querySelectorAll("dd"), sign => sign.getAttribute("aria-label"))).toEqual([
      "Yellow, 25 miles per hour", "White, 25 miles per hour",
    ]);
    expect(plan).toHaveTextContent("match the yellow zone marker");
    expect(respond).toHaveTextContent(
      "I ask “Are you armed?” first. The guidance depends on the answer and the state the driver’s in.",
    );
    expect(respond).toHaveTextContent(
      "I haven't tested this flow with drivers yet.",
    );
    expect(trust).toHaveTextContent("When you compare routes during a drive");
    expect(trust).toHaveTextContent("With Supabase configured");
    expect(scope.querySelector(".project-section-body p")).toHaveTextContent(
      "At my thesis show, I watched people switch routes",
    );
    expect(scope).toHaveTextContent("My address was already in Recent");
    expect(scope).toHaveTextContent("search only worked for place names");
    expect(scope).toHaveTextContent("added street addresses to search");
    expect(scope.querySelector(".project-section-body strong")).toHaveTextContent(
      "When they tried again a few minutes later, they found their addresses without help.",
    );
  });

  it("pairs the final illustration sequence and car drawings with their native screens", async () => {
    const { container } = render(await FreshGreensPage());
    const gallery = within(chapter(container, "fg-identity")).getByRole("region", {
      name: "Drawing the first three onboarding screens",
    });
    const pairedFiles = within(gallery).getAllByRole("img").map((image) =>
      [image.dataset.preview, image.dataset.screen].map((path) => path?.split("/").pop()),
    );
    expect(pairedFiles).toEqual([
      ["at-the-wheel.svg", "panel-1-screen.webp"],
      ["for-us-by-us.svg", "panel-2-screen.webp"],
      ["your-viewpoint.svg", "panel-3-screen.webp"],
      ["get-started-cars.png", "get-started-screen.webp"],
      ["permissions-car.svg", "permissions-screen.webp"],
    ]);

    const ios = within(gallery).getByRole("button", { name: "iOS screens" });
    const art = within(gallery).getByRole("button", { name: "Illustrations" });
    expect(art).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(ios);
    expect(ios).toHaveAttribute("aria-pressed", "true");
    const previews = () => within(gallery).getAllByRole("img").map((image) => image.dataset.preview?.split("/").pop());
    expect(previews()).toEqual(pairedFiles.map(([file, screen], i) => i < 3 ? screen : file));
    fireEvent.click(art);
    expect(previews()).toEqual(pairedFiles.map(([file]) => file));
  });

  it("frames current trust behavior before naming the route-ranking limit", async () => {
    const { container } = render(await FreshGreensPage());
    const respond = chapter(container, "fg-pulled-over");
    const trust = chapter(container, "fg-trust");
    const trustCopy = trust.textContent ?? "";

    expect(trust).toHaveTextContent(
      "What a Community flag tells you",
    );
    expect(`${respond.textContent} ${trustCopy}`).not.toMatch(/trusted agents/i);
    expect(within(trust).getByText("How reports are reviewed").closest("details")).toHaveTextContent(
      "Fresh Greens saves each report on the phone first",
    );
    expect(chapter(container, "fg-design")).toHaveTextContent("I couldn’t tell them which route was safest.");
    expect(container.querySelector(".reader-evidence-summary")).toBeNull();
    expect(trustCopy.indexOf("one report near a route")).toBeLessThan(
      trustCopy.indexOf("How reports are reviewed"),
    );
    expect(trust).not.toHaveTextContent(
      "A single account is never hidden or treated as proof",
    );
    expect(trust).not.toHaveTextContent(/one driver’s report can change which route/i);
    expect(trust).toHaveTextContent(
      "You can’t tell from the flag whether anyone reviewed it",
    );
    expect(within(trust).getByTestId("report-route-influence")).toBeInTheDocument();
  });

  it("separates the next usability study from open safety, support, and reporting questions", async () => {
    const { container } = render(await FreshGreensPage());
    const scope = chapter(container, "fg-scope");
    const scopeCopy = scope.textContent ?? "";

    expect(container.querySelector(".case-frontispiece")).toHaveTextContent("visitors found their addresses without help");
    expect(scope.querySelector("h2")).toHaveTextContent("Fixing address search at my thesis show");
    expect(scopeCopy).not.toMatch(/Built now|What remains/);
    expect(scope.querySelector('[data-evidence-proof="fresh-greens-address-retry"]')).toHaveTextContent(
      "they found their addresses without help",
    );
    expect(container).toHaveTextContent(
      "Working React Native prototype across 26+ screens",
    );
    expect(scope).toHaveTextContent(
      "Black drivers 55 and older to choose between two routes home",
    );
    expect(scope).toHaveTextContent("assume someone verified the report");
    expect(chapter(container, "fg-pulled-over")).toHaveTextContent("I haven't tested this flow with drivers yet");
    expect(chapter(container, "fg-trust")).toHaveTextContent("You can’t tell from the flag whether anyone reviewed it");
    expect(scopeCopy).not.toMatch(
      /improves safety|made drivers safer|a safer route recommendation/i,
    );
  });
});
