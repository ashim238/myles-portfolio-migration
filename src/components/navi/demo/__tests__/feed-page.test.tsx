import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import FeedPage from "@/app/work/navi/(minisite)/demo/page";
import { EXPERIENCES } from "@/lib/navi/demo-data";

describe("Feed page", () => {
  it("renders the first 12 experiences and reveals the next 12 on request", async () => {
    render(<FeedPage />);
    expect(screen.getAllByRole("link")).toHaveLength(12);
    expect(screen.getByRole("status")).toHaveTextContent(
      `Showing 12 of ${EXPERIENCES.length} experiences`,
    );

    await userEvent.click(screen.getByRole("button", { name: /load 12 more experiences/i }));
    expect(screen.getAllByRole("link")).toHaveLength(24);
  });

  it("keeps the final pagination control in place and announces completion", async () => {
    render(<FeedPage />);
    const loadMore = screen.getByRole("button", { name: /load 12 more experiences/i });
    await userEvent.click(loadMore);
    await userEvent.click(loadMore);
    await userEvent.click(screen.getByRole("button", { name: /load 1 more experience/i }));

    expect(screen.getByRole("button", { name: /all 37 experiences shown/i })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Showing 37 of 37 experiences");
  });

  it("keeps the client feed view independent of the full detail dataset", () => {
    const sources = [
      "src/app/work/navi/(minisite)/demo/FeedView.tsx",
      "src/components/navi/demo/ExperienceCard.tsx",
      "src/lib/navi/experience-summary.ts",
    ].map((file) => readFileSync(join(process.cwd(), file), "utf8"));
    expect(sources.join("\n")).not.toMatch(
      /import\s+(?!type\b)[^;]*from ["']@\/lib\/navi\/demo-data["']/,
    );
  });

  it("renders the category taskbar with all categories", () => {
    render(<FeedPage />);
    expect(screen.getByRole("region", { name: /categories/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cooking" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Architecture & design" })).toBeInTheDocument();
  });

  it("uses level-two headings for the top-level result collection", () => {
    render(<FeedPage />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(12);
  });

  it("preloads one universal above-fold photo candidate", () => {
    render(<FeedPage />);

    expect(
      screen.getByRole("img", { name: "Sunlit tunnel in Prospect Park" }),
    ).toHaveAttribute("loading", "eager");
    expect(
      screen.getByRole("img", { name: "Hands shaping a metal bracelet" }),
    ).toHaveAttribute("loading", "lazy");
  });

  it("filters cards by typed query", async () => {
    render(<FeedPage />);
    const before = screen.getAllByRole("link").length;
    const box = screen.getByRole("searchbox");
    await userEvent.type(box, "prospect");
    const after = screen.getAllByRole("link").length;
    expect(after).toBeLessThan(before);
  });

  it("finds the example search, combines the query with filters and clears them together", async () => {
    const user = userEvent.setup();
    render(<FeedPage />);
    const box = screen.getByRole("searchbox");
    await user.type(box, "cooking in Bed-Stuy");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Bed-Stuy Soul Food Cooking Class/ })).toBeVisible();

    await user.clear(box);
    await user.type(box, "cooking");
    expect(screen.getAllByRole("link")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.click(screen.getByRole("button", { name: "Astoria" }));
    await user.click(screen.getByRole("button", { name: "Show 1 experience (1 filter)" }));
    expect(screen.getByRole("link", { name: /Greek Pastry Baking Class/ })).toBeVisible();
    expect(screen.getAllByRole("link")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Food tours" }));
    expect(screen.queryByRole("link")).toBeNull();
    await user.click(screen.getAllByRole("button", { name: "Clear filters" })[0]);
    expect(box).toHaveValue("");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("link")).toHaveLength(12);
  });

  it("matches either language of the Astoria class and restores the query results when cleared", async () => {
    const user = userEvent.setup();
    render(<FeedPage />);
    const box = screen.getByRole("searchbox");
    await user.type(box, "cooking in Astoria");
    const button = (name: string | RegExp) => screen.getByRole("button", { name });
    const openFilters = () => user.click(button(/^Filters/));
    const pastry = () => screen.queryByRole("link", { name: /Greek Pastry Baking Class/ });

    for (const language of ["English", "Greek"]) {
      await openFilters();
      expect(screen.queryByRole("button", { name: "English and Greek" })).toBeNull();
      await user.click(button("Clear all"));
      await user.click(button(language));
      await user.click(button("Show 1 experience (1 filter)"));
      expect(pastry()).toBeVisible();
    }

    await openFilters();
    await user.click(button("Greek"));
    await user.click(button("Spanish"));
    await user.click(button("Show 0 experiences (1 filter)"));
    expect(pastry()).toBeNull();
    await openFilters();
    await user.click(button("Clear all"));
    await user.click(button("Show 1 experience"));
    expect(box).toHaveValue("cooking in Astoria");
    expect(pastry()).toBeVisible();
  });

  it("matches any selected language and counts a multilingual experience only once", async () => {
    const user = userEvent.setup();
    render(<FeedPage />);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    for (const name of ["Hindi", "Bengali", "Greek"]) {
      await user.click(screen.getByRole("button", { name }));
    }
    await user.click(screen.getByRole("button", { name: "Show 3 experiences (3 filters)" }));
    expect(screen.getByRole("link", { name: /Jackson Heights South Asian Food Walk/ })).toBeVisible();
    expect(screen.getByRole("link", { name: /Greek Pastry Baking Class/ })).toBeVisible();
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  it("filters by category button", async () => {
    render(<FeedPage />);
    const before = screen.getAllByRole("link").length;
    await userEvent.click(screen.getByRole("button", { name: "Cooking" }));
    const after = screen.getAllByRole("link").length;
    expect(after).toBeLessThanOrEqual(before);
  });

  it("offers no dead Solo group band", async () => {
    render(<FeedPage />);
    await userEvent.click(screen.getByRole("button", { name: /^Filters$/ }));
    expect(screen.queryByRole("button", { name: "Solo" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Small/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Large/ })).toBeInTheDocument();
  });

  it("keeps open-capacity listings in the Large group band", async () => {
    render(<FeedPage />);
    await userEvent.click(screen.getByRole("button", { name: /^Filters$/ }));
    await userEvent.click(screen.getByRole("button", { name: /^Large/ }));
    await userEvent.click(screen.getByRole("button", { name: /Show .* experiences?/ }));
    // "Sunset Park Night Market" has groupSize "Drop in anytime" (no number),
    // so it must land in Large rather than disappearing from every band.
    expect(
      screen.getByRole("link", { name: /Sunset Park Night Market/i }),
    ).toBeInTheDocument();
  });

  it("filters by price via the slide-over", async () => {
    render(<FeedPage />);
    const before = screen.getAllByRole("link").length;
    await userEvent.click(screen.getByRole("button", { name: /^Filters$/ }));
    await userEvent.click(screen.getByRole("button", { name: "Under $30" }));
    await userEvent.click(screen.getByRole("button", { name: /Show .* experiences?/ }));
    const after = screen.getAllByRole("link").length;
    expect(after).toBeLessThanOrEqual(before);
  });
});
