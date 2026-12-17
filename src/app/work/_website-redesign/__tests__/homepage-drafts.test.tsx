import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { HomeDirections } from "../draft-exhibits";

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    disconnect() {}
  });
});
afterEach(() => { vi.unstubAllGlobals(); });

it("keeps each job and its dots in the diagram through both views", () => {
  const { container } = render(<HomeDirections />);
  const rows = screen.getAllByRole("listitem");
  expect(rows.map(row => row.textContent)).toEqual([
    "Pipefitter", "Plumber", "Steamfitter", "Sprinkler Fitter", "Marine Pipefitter",
  ]);
  const dots = Array.from(container.querySelectorAll(".jd-job-cloud circle"));
  expect(dots.length).toBeGreaterThan(0);
  expect(new Set(dots.map(node => [node.getAttribute("cx"), node.getAttribute("cy")].join(","))).size)
    .toBe(dots.length);
  fireEvent.click(screen.getByRole("radio", { name: "Job titles" }));
  expect(screen.getByRole("status")).toHaveTextContent(/each job title separately/);
  expect(container.querySelectorAll(".jd-job-cloud")).toHaveLength(rows.length);
  const splitDots = container.querySelectorAll(".jd-job-cloud circle");
  expect(splitDots).toHaveLength(dots.length);
  expect(dots.every((dot, i) => splitDots[i] === dot)).toBe(true);
  fireEvent.click(screen.getByRole("radio", { name: "Federal code" }));
  expect(screen.getByRole("status")).toHaveTextContent(/counts all five titles together/);
});

it("matches the original sample pipefitter counts when selecting a county by row or pin", () => {
  const { container } = render(<HomeDirections />);
  fireEvent.click(screen.getByRole("radio", { name: /Home B/ }));
  expect(screen.getByText("Employers and postings are samples.")).toBeVisible();
  const chart = within(screen.getByRole("group", { name: "Pipefitter postings in North Carolina" }));
  const result = container.querySelector(".jd-result")!;
  function check(name: string, count: number, employer: string) {
    expect(chart.getByRole("radio", { name: `${name} County, ${count} pipefitter postings` })).toBeChecked();
    expect(screen.getByRole("button", { name: "Select " + name + " County" })).toHaveAttribute("aria-pressed", "true");
    expect(result).toHaveTextContent(name + " County");
    expect(result).toHaveTextContent(employer);
    expect(result.querySelector(".jd-postings strong")).toHaveTextContent(String(count));
  }
  check("Wake", 95, "Mechanical contractor");
  fireEvent.click(chart.getByRole("radio", { name: /Mecklenburg/ }));
  check("Mecklenburg", 90, "Industrial contractor");
  fireEvent.click(screen.getByRole("button", { name: "Select Buncombe County" }));
  check("Buncombe", 121, "Mechanical contractor");
});
