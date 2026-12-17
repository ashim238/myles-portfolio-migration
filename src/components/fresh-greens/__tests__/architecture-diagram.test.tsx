import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArchitectureDiagram } from "@/components/fresh-greens";

describe("ArchitectureDiagram", () => {
  it("exposes the route scoring flow as readable text in order", () => {
    render(<ArchitectureDiagram />);

    const diagram = screen.getByRole("figure", {
      name: "How Fresh Greens scores routes",
    });
    expect(diagram).toHaveTextContent("doesn’t check whether different drivers reported the same concern");
    const headings = within(diagram).getAllByRole("heading");
    expect(headings.map((heading) => heading.textContent)).toEqual([
      "Map the conditions",
      "Score each route",
      "Compare routes",
      "Data sources",
    ]);
    expect(within(diagram).getAllByRole("listitem")).toHaveLength(3);
    const sources = diagram.querySelector("details")!;
    expect(sources.open).toBe(false);
    fireEvent.click(within(diagram).getByText("Data sources"));
    expect(sources.open).toBe(true);
    const groups = Array.from(sources.querySelectorAll("dl > div"), row => [
      row.querySelector("dt")?.textContent, row.querySelector("dd")?.textContent,
    ]);
    expect(groups).toEqual([
      ["Places and addresses", "Mapbox Search"],
      ["Routes and travel times", "Mapbox Directions (OSRM backup)"],
      ["Daylight", "SunCalc"],
      ["Weather and visibility", "Open-Meteo"],
      ["Streetlights, parks, and land use", "OpenStreetMap"],
      ["Road conditions", "Driver reports, Mapbox incidents, and DOT-511 (demo only)"],
    ]);
    fireEvent.click(within(diagram).getByText("Data sources"));
    expect(sources.open).toBe(false);
    expect(within(diagram).getByText(/highest-scoring route/)).toBeVisible();
    expect(diagram.querySelector("[tabindex]")).toBeNull();
  });
});
