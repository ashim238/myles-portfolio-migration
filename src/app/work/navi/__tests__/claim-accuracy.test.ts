import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  NAVI_SURVEY_META,
  NAVI_SURVEY_STATS,
} from "@/lib/navi-survey-data";

const applicantFacingFiles = [
  "content/projects/navi.md",
  "src/app/work/navi/page.tsx",
  "src/app/resume/page.tsx",
];

const readSource = (file: string) =>
  readFileSync(resolve(process.cwd(), file), "utf8");

describe("Navi evidence claims", () => {
  it("removes the unsupported concept-test preference across public sources", () => {
    for (const file of applicantFacingFiles) {
      const source = readSource(file);
      expect(source).not.toContain("78%");
      expect(source).not.toMatch(/testers? preferred/i);
      expect(source).not.toMatch(/concept-test participants preferred/i);
    }
  });

  it("does not present three respondent groups as one heuristic evaluation", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");

    expect(projectPage).not.toMatch(/three user groups/i);
    expect(projectPage).not.toMatch(/tourism professionals, local business owners/i);
    expect(projectPage).not.toMatch(/three groups.{0,80}heuristic/i);
  });

  it("stores exact survey counts and participant scope with the percentages", () => {
    expect(NAVI_SURVEY_META).toMatchObject({
      responseCount: 14,
    });
    expect(NAVI_SURVEY_META).not.toHaveProperty("localBusinessCount");
    expect(NAVI_SURVEY_META.source).toMatch(/resident survey/i);
    expect(
      NAVI_SURVEY_STATS.map(({ id, count, value }) => ({ id, count, value })),
    ).toEqual([
      { id: "overcrowding", count: 10, value: 71 },
      { id: "authentic", count: 7, value: 50 },
    ]);
  });

  it("keeps the intro and heatmap framed as an unmeasured first concept", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");

    expect(projectPage).not.toMatch(/mapped tourist density/i);
    expect(projectPage).not.toMatch(/mapping tourist density showed/i);
    expect(projectPage).not.toMatch(/over 60 million visitors each year/i);
    expect(projectPage).not.toMatch(/most go to the same ten\s+places/i);
    expect(projectPage).not.toMatch(/businesses[\s\S]{0,100}struggle for visibility/i);
    expect(projectPage).not.toMatch(/residents[\s\S]{0,100}absorb the side effects/i);
    const intro = projectPage.split("<HeatmapExplorer />")[0].replace(/\s+/g, " ");
    expect(intro).toMatch(/first idea was a heatmap of Manhattan/i);
    expect(intro).toMatch(/wanted the heatmap to show.{0,50}where the crowds were in real time/i);
    expect(intro).toMatch(/find somewhere quieter/i);
    expect(intro).toMatch(/couldn’t build live updates/i);
    expect(intro).toMatch(/we chose which neighborhoods to highlight in Figma/i);
    expect(projectPage).toContain("<HeatmapExplorer />");
  });

  it("keeps participant scope, ownership, and exact findings connected", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");

    const research = projectPage.split("<SurveyResponseChart")[0].replace(/\s+/g, " ");
    expect(research).toContain("I surveyed 14 NYC residents through Google Forms");
    expect(research).toContain("Ten were graduate students and four were working professionals");
    expect(research).toContain("I sent a separate questionnaire to two local businesses");
    expect(research).toMatch(/spoke with NYC Tourism.{0,60}regenerative work was already happening across the city/i);
    expect(research).toMatch(/how visitors would find it/i);
    expect(projectPage).not.toMatch(/resident and stakeholder|including two from/i);
    expect(research).toContain("comparing notes as New Yorkers");
    expect(projectPage.replace(/\s+/g, " ")).toContain(
      "I based these trips on our conversations, the survey, and our team’s review of six travel platforms",
    );
    expect(projectPage).toMatch(
      /I evaluated Airbnb with\s+Kaori\s+Ogawa and Amy\s+Zhang/i,
    );
    expect(projectPage).toContain("<SurveyResponseChart");
    expect(projectPage).toMatch(/separate assignment in fall 2025, I evaluated Airbnb/i);
    expect(projectPage.indexOf("<HeuristicInsightCards")).toBeGreaterThan(projectPage.indexOf('id="nv-system"'));
    expect(projectPage.split('id="nv-system"')[0]).not.toContain("evaluated Airbnb");
    expect(projectPage).not.toMatch(
      /NYC residents (?:wanted|needed|preferred|said)/i,
    );
  });

  it("separates graduate-studio ownership from the solo rebuild", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");

    expect(projectPage).toContain(
      'tools="Figma, FigJam, React, TypeScript"',
    );
    expect(projectPage).toContain(
      'outcome="We prototyped Navi in Figma. I built the React demo on my own."',
    );
    expect(projectPage).toMatch(/My teammate[\s\S]{0,180}information\s+architecture/i);
    expect(projectPage).toMatch(
      /I\s+created\s+the\s+design\s+system\s+from\s+head\s+to\s+toe/i,
    );
    expect(projectPage).toMatch(/After the semester[\s\S]{0,180}on my own/i);
  });

  it("preserves the studio brief, sample boundaries, and wider findings", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");
    const projectProse = projectPage.replace(/\s+/g, " ");

    expect(projectProse).toMatch(/regenerative tourism.{0,80}visitors.{0,80}local businesses, artisans, and longtime residents/i);
    expect(projectProse).toMatch(/Residents also mentioned rising costs and the displacement of local businesses/i);
    expect(projectProse).toMatch(/13 of 14 picked social media.{0,60}nine picked recommendations from friends/i);
    expect(projectProse).toMatch(/They could choose both/);
    expect(projectProse).toMatch(/two local businesses.{0,100}outside of social media and get them to come back/i);
    expect(projectProse).toMatch(/search by activity and neighborhood/i);
    expect(projectProse).not.toMatch(/Survey responses.{0,100}repeat visitor relationships/i);
  });

  it("labels target segments as a hypothesis and the studio as unimplemented", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");
    const projectProse = projectPage.replace(/\s+/g, " ");

    expect(projectProse).not.toMatch(/grouped responses into three archetypes/i);
    expect(projectProse).toMatch(/hadn’t tested these scenarios with visitors/i);
    expect(projectProse).toMatch(/didn’t have an engineer or a budget/i);
    expect(projectProse).toMatch(/project stayed in Figma/i);
  });

  it("keeps the institutional path plausible rather than claimed", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");
    const projectProse = projectPage.replace(/\s+/g, " ");

    expect(projectProse).toMatch(/What I’d explore.{0,300}possible partnership with NYC Tourism/i);
    expect(projectProse).not.toMatch(/partnered with NYC Tourism|our partnership with NYC Tourism/i);
    expect(projectProse).not.toMatch(/presented (?:to|Navi to) NYC Tourism/i);
  });

  it("retains the complete chapter artifact stack", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");
    const researchArtifacts = readSource(
      "src/components/navi/research-artifacts.tsx",
    );

    for (const component of [
      "LeadMedia",
      "RecruiterCut",
      "HeatmapExplorer",
      "HeuristicInsightCards",
      "SurveyResponseChart",
      "NaviResearchArtifacts",
      "ExperienceCard",
      "NaviDemoEmbed",
      "ProjectWorkJump",
      "NaviAnimReady",
    ]) {
      expect(projectPage).toContain(`<${component}`);
    }

    expect(researchArtifacts).toContain('aria-label="Research-informed archetypes"');
    expect(researchArtifacts).toContain('aria-label="Journey-map excerpt"');
    expect(researchArtifacts).toContain(
      'aria-label="Individual booking-flow excerpt"',
    );
  });

  it("separates research evidence, planning artifacts, and future work", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");

    expect(projectPage).toMatch(/From research to three archetypes/i);
    const board = readSource("src/components/navi/research-artifacts.tsx");
    expect(board).toContain("Our team’s planning notes");
    const [current, planned] = projectPage.split("Working now")[1].split("What I’d explore");
    expect(planned).toContain("Group bookings");
    expect(current).not.toMatch(/group reservation|group bookings|friends could book together/i);
    expect(projectPage).not.toMatch(/three personas/i);
    expect(projectPage).not.toContain("Those flows are present in the rebuild");
    expect(planned).toContain("More neighborhood guides");
    expect(planned).toContain("How hosts list activities");
  });

  it("removes the metric frontmatter and gives the gallery a factual artifact outcome", () => {
    const content = readSource("content/projects/navi.md");

    expect(content).not.toContain("outcomeMetricValue:");
    expect(content).not.toContain("outcomeMetricLabel:");
    expect(content).toContain(
      "outcomeRest: Portfolio rebuild with a live component system and working booking flow.",
    );
    expect(content).toContain(
      "highlightQuote: The heatmap could show people where to go, but not what to do when they got there.",
    );
    expect(content).not.toContain(
      "Navi reframes tourism from destination checklists to intentional neighborhood participation.",
    );
  });

  it("keeps condensed gallery copy separate from the evidence-led page lede", () => {
    const content = readSource("content/projects/navi.md");
    const projectPage = readSource("src/app/work/navi/page.tsx");
    const summary =
      "A graduate-studio concept for learning about a neighborhood, planning an activity, and getting there. I later rebuilt it as a working portfolio demo.";

    expect(content).toContain(`summary: ${summary}`);
    expect(projectPage).toMatch(
      /I surveyed 14 NYC residents through Google Forms/i,
    );
    expect(projectPage).not.toContain("{project?.summary ??");
    expect(content).not.toMatch(/local heartbeat/i);
    expect(projectPage).not.toMatch(/local heartbeat/i);
  });

  it("labels the current system and demo as a post-semester rebuild", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");
    const resume = readSource("src/app/resume/page.tsx");

    expect(projectPage).toMatch(/After the semester.{0,120}React and TypeScript/i);
    expect(projectPage).not.toContain("This is the prototype that would have shipped on day one.");
    expect(projectPage).not.toContain("Every design decision linked back to research findings");
    expect(projectPage).not.toContain("Journey mapping validated");
    expect(resume).toMatch(/rebuilt (?:it|the concept)/i);
  });

  it("lets the chapter TOC lead directly into the case study", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");

    expect(projectPage).not.toContain("case-tier-divider");
    expect(projectPage).not.toContain("The full breakdown");
  });

  it("moves from the early heatmap premise into the next concept without repeating it", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx");
    const artifactCopy = readSource("src/components/navi.tsx");

    expect(projectPage).not.toContain(
      "Early on, the team considered a heatmap solution",
    );
    expect(projectPage).not.toMatch(
      /Navi&apos;s proposed alternative connected trip planning/,
    );
    const prose = projectPage.replace(/\s+/g, " ");
    expect(prose).toMatch(/heatmap of Manhattan.{0,90}get off the train wondering what to do there/i);
    expect(prose).toMatch(/search by activity and neighborhood.{0,100}Learn, Plan, Go/i);
    expect(artifactCopy).not.toContain("not the same ten default stops");
    expect(artifactCopy).toContain("a sample Learn entry written for this case study");
    expect(artifactCopy).not.toContain("Learn would open with the neighborhood’s history");
    expect(artifactCopy).toContain('className="nv-heatmap-map-selection"');
    expect(artifactCopy).toContain('className="nv-heatmap-map-context"');
    expect(artifactCopy).not.toContain('className="nv-heatmap-map-name">{activeName}.</strong>');
  });

  it("keeps Learn, Plan, Go distinct from the separate booking module", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx").replace(
      /\s+/g,
      " ",
    );

    expect(projectPage).toMatch(/Learn.{0,200}neighborhood, the ride, and the host/i);
    expect(projectPage).toMatch(/Learn.{0,260}fish out of water/i);
    const guide = projectPage.split('<figure className="nv-field-guide"')[1].split("</figure>")[0];
    expect(guide).toMatch(/Plan.{0,180}sample ride, I’d show what to bring/i);
    expect(guide).toMatch(/how much of your \$48 would go toward tree care/i);
    expect(guide).toMatch(/Go.{0,180}demo lists ways to get there without a car/i);
    expect(guide).toMatch(/I pictured walking and transit directions from wherever you were/i);
    expect(guide).not.toMatch(/booking widget|book with the host/i);
    expect(projectPage).toMatch(/From Figma to a working reservation.{0,180}booking widget for one person/i);
    expect(projectPage).not.toContain(
      "Go carries a trip into an individual booking.",
    );
  });

  it("records the bounded semester test and the resulting card hierarchy", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx").replace(
      /\s+/g,
      " ",
    );

    expect(projectPage).toMatch(/design students reviewed the homepage and search in Figma/i);
    expect(projectPage).toMatch(/other design students/i);
    expect(projectPage).toMatch(/made the cards the same height/i);
    expect(projectPage).toMatch(/trimmed the tags and copy/i);
    expect(projectPage).toMatch(/semester ended before we could test the Learn, Plan, Go guide or the booking flow/i);
    expect(projectPage).toMatch(/activity, location, and price still mattered most to me/i);
    expect(projectPage).toMatch(/Going Fast.{0,50}take priority/i);
    expect(projectPage).toMatch(/Going Fast.{0,120}spots ran low/i);
    expect(projectPage).toMatch(/Popular.{0,100}ticket sales across events over the same period/i);
    expect(projectPage).toMatch(/set the labels by hand in the demo/i);
  });

  it("shows the two Figma card rows beside the critique before any optional disclosure", () => {
    const page = readSource("src/app/work/navi/page.tsx");
    const critique = page.split('id="nv-system"')[1].split('id="nv-screens"')[0];
    expect(critique).toContain('src="/projects/navi/cards-draft.jpg"');
    expect(critique).toContain('src="/projects/navi/cards-revised.jpg"');
    expect(critique).toContain("Browse demo listings");
    expect(critique).not.toContain("Compare the cards");
    expect(critique).not.toContain("Explore the homepage layout");
    expect(critique).toContain("Weaving Class");
    expect(critique).toMatch(/activity type its own label[\s\S]*?<ExperienceCard/);
    expect(critique).toContain("experience={pastryClass}");
    expect(page).toContain('getExperienceBySlug("astoria-greek-baking")');
  });

  it("states Myles's system ownership and the collaboration constraint", () => {
    const projectPage = readSource("src/app/work/navi/page.tsx").replace(
      /\s+/g,
      " ",
    );

    expect(projectPage).toMatch(/created the design system from head to toe/i);
    expect(projectPage).toMatch(/teammate.{0,100}original information architecture/i);
    expect(projectPage).toMatch(/different schedules.{0,80}some of us knew Figma better than others/i);
    expect(projectPage).toMatch(
      /design system.{0,180}what residents and business owners told us/i,
    );
    expect(projectPage).toMatch(/In Figma.{0,90}booking widget for one person/i);
    expect(projectPage).toMatch(/booking widget/i);
    expect(projectPage).toMatch(/host profile/i);
    expect(projectPage).toMatch(/I still wanted friends to book together/i);
  });

  it("keeps Myles's spoken definition of Plan", () => {
    const projectProse = readSource("src/app/work/navi/page.tsx").replace(
      /\s+/g,
      " ",
    );

    expect(projectProse).toMatch(
      /Plan is supposed to help someone, well, plan\./,
    );
  });

  it("distinguishes classmates’ design critique from future user testing", () => {
    const prose = readSource("src/app/work/navi/page.tsx").replace(/\s+/g, " ");
    expect(prose).toMatch(/reviewed the homepage and search in Figma.{0,65}layout feedback/);
    expect(prose).toMatch(/still need to test the React demo with visitors and local hosts/);
    expect(prose).not.toMatch(/visitors (tested|validated) the booking flow/i);
  });

  it("keeps the teamwork constraint and first version decision in Myles’s voice", () => {
    const projectProse = readSource("src/app/work/navi/page.tsx").replace(
      /\s+/g,
      " ",
    );

    expect(projectProse).toContain("We had different schedules");
    expect(projectProse).toContain(
      "In Figma, I was comfortable starting with a host profile and a booking widget for one person. I still wanted friends to book together.",
    );
    expect(projectProse).not.toContain(
      "No engineering resources or budget kept the prototype in Figma.",
    );
  });
});
