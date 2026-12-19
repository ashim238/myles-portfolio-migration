import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NaviResearchArtifacts } from "@/components/navi/research-artifacts";

const naviSource = readFileSync(
  resolve(process.cwd(), "src/components/navi.tsx"),
  "utf8",
);
const portfolioSurfacesCss = readFileSync(
  resolve(process.cwd(), "src/app/styles/portfolio-surfaces.css"),
  "utf8",
);
const naviAnimReadySource = naviSource.slice(
  naviSource.indexOf("export function NaviAnimReady()"),
  naviSource.indexOf("/* ── Heuristic insight cards"),
);

describe("NaviResearchArtifacts", () => {
  it("keeps the two survey findings distinct from the group planning research", () => {
    render(<NaviResearchArtifacts />);
    const profiles = screen.getByLabelText("Research-informed archetypes");
    const rows = profiles.querySelectorAll("[data-archetype-id]");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent(/Resident survey.*11 of 14.*lesser-known.*Ororo.*In the demo.*neighborhood/);
    expect(rows[1]).toHaveTextContent(/Resident survey.*6 of 14.*schedule.*Selina.*In the demo.*duration/);
    expect(rows[2]).toHaveTextContent(/Market research and informal chats.*family trips.*Cain.*Planned.*group reservation/);
    expect(rows[2]).not.toHaveTextContent(/survey|in the demo/i);
  });

  it("does not credit the studio booking plan to the later evaluation", () => {
    render(<NaviResearchArtifacts />);
    expect(screen.getByLabelText("Research-informed archetypes")).not.toHaveTextContent(/Airbnb/);
  });

  it("keeps the journey and individual booking sequence available as text", () => {
    render(<NaviResearchArtifacts />);
    const journey = screen.getByLabelText("Journey-map excerpt");
    for (const stage of ["Awareness", "Consideration", "Decision"]) {
      expect(within(journey).getByText(stage)).toBeInTheDocument();
    }
    const booking = screen.getByLabelText("Individual booking-flow excerpt");
    const steps = [...booking.querySelectorAll("li")];
    expect(steps.map((li) => li.dataset.stepId)).toEqual([
      "discover", "detail", "schedule", "cost", "confirm",
    ]);
    expect(steps[3]).toHaveTextContent("Review the total");
    expect(booking).toHaveTextContent("We planned to show the total at step 4.");
    expect(booking).toHaveTextContent(/Reserve now.*straight to a sample confirmation/);
  });

  it("pairs each traveler goal with the proposed design in the same row", () => {
    render(<NaviResearchArtifacts />);
    const journey = screen.getByLabelText("Journey-map excerpt");
    const stages = journey.querySelectorAll("li");
    expect(stages).toHaveLength(3);
    for (const stage of stages) {
      expect(within(stage).getByText("Traveler’s goal")).toBeInTheDocument();
      expect(within(stage).getByText("What Navi would show")).toBeInTheDocument();
      expect(stage.querySelectorAll("dd")).toHaveLength(2);
    }
    expect(stages[2]).toHaveTextContent("Know the cost before booking.");
    expect(stages[2]).toHaveTextContent("A booking summary with the full price.");
  });

  it("labels the diagrams as internal planning rather than validation", () => {
    render(<NaviResearchArtifacts />);
    expect(screen.getByText("Our team’s planning notes")).toBeInTheDocument();
    expect(screen.queryByText(/validated/i)).not.toBeInTheDocument();
  });

  it("keeps the supporting disclosure on the research board’s paper surface", () => {
    expect(portfolioSurfacesCss).toMatch(
      /\.nv-research-board \.project-evidence-disclosure\s*\{[\s\S]*?background:\s*var\(--nv-research-board-surface\);[\s\S]*?color:\s*var\(--nv-research-board-ink\);/,
    );
    expect(portfolioSurfacesCss).toMatch(
      /\.nv-research-board \.project-evidence-disclosure-content\s*\{[\s\S]*?border-color:\s*var\(--nv-research-board-line\);/,
    );
  });

  it("makes only the research artifacts reveal one-shot", () => {
    expect(naviAnimReadySource).toMatch(
      /if \(entry\.isIntersecting\) \{[\s\S]*?classList\.add\("nv-reveal--visible"\);[\s\S]*?classList\.contains\("nv-research-artifacts"\)[\s\S]*?io\.unobserve\(entry\.target\);/,
    );
    expect(naviAnimReadySource).toMatch(
      /\} else \{\s*entry\.target\.classList\.remove\("nv-reveal--visible"\);/,
    );
  });
});
