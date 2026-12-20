import { fireEvent, render, screen, within } from "@testing-library/react";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  BeforeAfterPhones,
  LockedSwappableView,
  NewsletterComposer,
  TemplateSwitcher,
} from "@/components/understandingfafsa";
import { LightboxProvider } from "@/components/lightbox-provider";
import { UF_ASSETS } from "@/lib/understandingfafsa-assets";

beforeEach(() => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});

describe("UnderstandingFAFSA newsletter composer accessibility", () => {
  it("uses bounded WebP tiles while retaining links to every original tall capture", () => {
    for (const capture of [
      UF_ASSETS.mobileBefore,
      UF_ASSETS.mobileAfter,
      UF_ASSETS.templateWeekly,
    ]) {
      expect(capture).toHaveProperty("originalSrc");
      expect(capture).toHaveProperty("tiles");
      expect(capture.originalSrc).toMatch(/\.(?:jpe?g)$/u);
      expect(capture.tiles.length).toBeGreaterThan(1);
      expect(
        existsSync(resolve(process.cwd(), "public", capture.originalSrc.slice(1))),
      ).toBe(true);

      for (const tile of capture.tiles) {
        expect(tile.src).toMatch(/\.webp$/u);
        expect(tile.width).toBeLessThanOrEqual(1080);
        expect(tile.height).toBeLessThanOrEqual(2048);
        expect(
          existsSync(resolve(process.cwd(), "public", tile.src.slice(1))),
        ).toBe(true);
      }
    }
  });

  it("explains the student template and highlights each layer on the same artwork", () => {
    render(<LightboxProvider><LockedSwappableView /></LightboxProvider>);
    const student = screen.getByRole("region", { name: "The student section" });
    const layers = within(student).getByRole("group", { name: "Annotation focus" });
    const image = within(student).getByRole("img");
    expect(image.getAttribute("src")).toContain("modular-students.png");
    expect(student).toHaveTextContent("Kim could swap in new stories herself");
    expect(within(student).getAllByRole("group")).toHaveLength(1);
    expect(within(layers).getByRole("button", { name: "Both" })).toHaveAttribute("aria-pressed", "true");
    expect(student.querySelectorAll(".uf-editable-guides rect")).toHaveLength(5);
    expect(student.querySelector(".uf-fixed-guides path")).toHaveAttribute("stroke-dasharray");

    for (const [name, description] of [
      ["Swappable", /headline, icon, text, and links/],
      ["Locked", /wave dividers and the space before each list/],
      ["Both", /editable content outlined and fixed waves/],
    ] as const) {
      fireEvent.click(within(layers).getByRole("button", { name }));
      expect(within(layers).getByRole("button", { pressed: true })).toHaveTextContent(name);
      expect(image).toHaveAccessibleName(description);
      expect(student.querySelector(".uf-annotations")).toHaveAttribute("data-focus", name.toLowerCase());
      expect(student.querySelectorAll(".uf-fixed-guides rect")).toHaveLength(name === "Locked" ? 2 : 0);
    }
  });

  it("keeps the selected layer and restores focus after enlarging the student section", () => {
    render(<LightboxProvider><LockedSwappableView /></LightboxProvider>);
    const locked = screen.getByRole("button", { name: "Locked" });
    fireEvent.click(locked);
    const trigger = screen.getByRole("button", { name: /Expand image: Students block/ });
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAccessibleName(/wave dividers and the space before each list/);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(locked).toHaveAttribute("aria-pressed", "true");
  });

  it("opens directly on a working portfolio demo without the estimated clipping meter", () => {
    render(<NewsletterComposer />);
    const composer = screen.getByRole("region", { name: "Interactive newsletter composer" });
    expect(composer).toHaveAttribute("id", "uf-composer");
    expect(within(composer).getByText("Portfolio demo")).toBeVisible();
    expect(screen.getByRole("button", { name: "Preview email" })).toBeVisible();
    expect(composer).not.toHaveTextContent(/KB|clipping/i);
  });

  it("shows opening excerpts and preserves links to both original captures", () => {
    const { container } = render(<BeforeAfterPhones />);
    expect(container.querySelector(".uf-phone-screen--scroll")).toBeNull();
    expect(container.querySelectorAll(".uf-newsletter-excerpt")).toHaveLength(2);
    expect(screen.getAllByRole("img")).toHaveLength(2);
    expect(container).not.toHaveTextContent(/open rate/i);
    const links = screen.getAllByRole("link", { name: /Open original .* capture/ });
    expect(links.map(link => link.getAttribute("href"))).toEqual([
      UF_ASSETS.mobileBefore.originalSrc, UF_ASSETS.mobileAfter.originalSrc,
    ]);
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("exposes the swappable blocks as a valid named list without treating the canvas as a list", () => {
    const { container } = render(<NewsletterComposer />);

    const canvas = container.querySelector(".uf-composer-canvas");
    expect(canvas).not.toHaveAttribute("role", "list");
    expect(canvas).not.toHaveAttribute("aria-live");

    const preview = screen.getByRole("region", { name: "Assembled send" });
    const list = within(preview).getByRole("list", {
      name: "Swappable newsletter blocks",
    });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  });

  it("previews all seven sections in the chosen order with a fixed header and footer", () => {
    const { container } = render(<NewsletterComposer />);
    const names = () => Array.from(container.querySelectorAll("dialog img"), img => img.getAttribute("alt")?.split(" ")[0]);
    fireEvent.click(screen.getByRole("button", { name: /Add Related reading/ }));
    fireEvent.click(screen.getByRole("button", { name: /Add Editor's picks/ }));
    fireEvent.click(screen.getByRole("button", { name: "Move Related reading up" }));
    expect(names()).toEqual(["Newsletter", "Lead", "Students", "Related", "Guide", "Curated", "Footer"]);
    expect(screen.getByRole("region", { name: "Assembled send" })).not.toHaveTextContent(/clipping|KB/i);
    fireEvent.click(screen.getByRole("button", { name: "Remove Guides" }));
    expect(names()).toEqual(["Newsletter", "Lead", "Students", "Related", "Curated", "Footer"]);
    expect(screen.getByRole("button", { name: "Remove Editor's picks" })).toHaveFocus();
  });

  it("preserves each issue when switching examples and only resets the current issue", () => {
    render(<NewsletterComposer />);
    const issue = screen.getByRole("region", { name: "Assembled send" });
    const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
    click(/Add Related reading/);
    click("ICYMI");
    expect(screen.getByRole("button", { name: "ICYMI" })).toHaveAttribute("aria-pressed", "true");
    expect(within(issue).getAllByRole("listitem")).toHaveLength(1);
    click(/Add Guides/);
    click("Weekly issue");
    expect(within(issue).getAllByRole("listitem")).toHaveLength(4);
    expect(within(issue).getByText("Related reading")).toBeVisible();
    click("Reset");
    expect(within(issue).getAllByRole("listitem")).toHaveLength(3);
    click("ICYMI");
    expect(within(issue).getByText("Guides")).toBeVisible();
    click("Reset");
    expect(within(issue).getAllByRole("listitem")).toHaveLength(1);
  });

  it("gives only the tall template a named keyboard-scroll region and accurate note", () => {
    render(<TemplateSwitcher />);

    const weekly = screen.getByRole("region", {
      name: "Scrollable Weekly newsletter template",
    });
    expect(weekly).toHaveAttribute("tabindex", "0");
    expect(
      screen.getByText(
        "Scroll inside the frame to read the full send.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Open original Weekly capture" }),
    ).toHaveAttribute("href", UF_ASSETS.templateWeekly.originalSrc);
    expect(within(weekly).getAllByRole("img")).toHaveLength(1);
    const weeklyTiles = weekly.querySelectorAll("img");
    expect(weeklyTiles.length).toBeGreaterThan(1);
    for (const image of weeklyTiles) {
      expect(image).toHaveAttribute("loading", "lazy");
      expect(image).toHaveAttribute("alt", "");
    }

    fireEvent.click(screen.getByRole("button", { name: "Event" }));

    expect(
      screen.queryByRole("region", {
        name: "Scrollable Event newsletter template",
      }),
    ).toBeNull();
    expect(
      screen.queryByText(/Two of the three template types/),
    ).toBeNull();
    expect(screen.queryByText(/Counselor toolkit ships/)).toBeNull();
    expect(
      screen.getByRole("link", { name: "Open original Event capture" }),
    ).toHaveAttribute("href", UF_ASSETS.templateEvent.src);
    expect(
      screen.getByRole("button", { name: /Expand image: Event-specific/ }),
    ).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Weekly" }));
    expect(
      screen.getByRole("link", { name: "Open original Weekly capture" }),
    ).toHaveAttribute("href", UF_ASSETS.templateWeekly.originalSrc);
    expect(screen.queryByRole("link", { name: "Open original Event capture" })).toBeNull();
  });

  it("returns focus to the available sections when the last story is removed", () => {
    render(<NewsletterComposer />);
    fireEvent.click(screen.getByRole("button", { name: "ICYMI" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove Editor's picks" }));
    expect(screen.getByRole("button", { name: /Add Lead story/ })).toHaveFocus();
    expect(screen.getByText("Add a section to start your issue.")).toBeVisible();
  });

  it("renders each composer block name once", () => {
    render(<NewsletterComposer />);

    const preview = screen.getByRole("region", { name: "Assembled send" });
    expect(within(preview).getAllByText("Lead story")).toHaveLength(1);
    expect(within(preview).getAllByText("Guides")).toHaveLength(1);
  });

  it("keeps keyboard focus on the same section when a move disables its arrow", () => {
    render(<NewsletterComposer />);
    const arrow = (direction: string) => screen.getByRole("button", { name: `Move For students ${direction}` });
    arrow("up").focus();
    fireEvent.click(arrow("up"), { detail: 0 });
    expect(arrow("up")).toBeDisabled();
    expect(arrow("down")).toHaveFocus();
    fireEvent.click(arrow("down"), { detail: 0 });
    expect(arrow("down")).toHaveFocus();
    fireEvent.click(arrow("down"), { detail: 0 });
    expect(arrow("down")).toBeDisabled();
    expect(arrow("up")).toHaveFocus();
  });

  it("announces an added block through one concise atomic status region", () => {
    const { container } = render(<NewsletterComposer />);

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveAttribute("aria-atomic", "true");
    expect(status).toBeEmptyDOMElement();
    expect(container.querySelectorAll('[aria-live="polite"]')).toHaveLength(1);

    fireEvent.click(
      screen.getByRole("button", { name: /Add Related reading block/ }),
    );

    expect(status).toHaveTextContent(
      "Added Related reading before the footer.",
    );
    expect(status).not.toHaveTextContent("Newsletter header block");
  });

  it("keeps focus on Add until View section takes the reader to the latest copy", () => {
    render(<NewsletterComposer />);
    const shelf = screen.getByRole("region", { name: "Available blocks" });
    const add = within(shelf).getByRole("button", { name: /Add Related reading/ });
    add.focus();
    fireEvent.click(add);
    fireEvent.click(add);
    expect(add).toHaveFocus();
    expect(shelf).toHaveTextContent("Related reading added above the footer.");
    const view = within(shelf).getByRole("button", { name: "View section" });
    fireEvent.click(view);
    const rows = screen.getByRole("list", { name: "Swappable newsletter blocks" });
    const latest = within(rows).getAllByRole("listitem").at(-1)!;
    expect(latest).toHaveFocus();
    expect(latest).toHaveTextContent("Related reading");
    fireEvent.click(within(latest).getByRole("button", { name: "Move Related reading up" }));
    expect(view).not.toBeInTheDocument();
  });

  it("clears the addition shortcut on removal, reset, or switching issues", () => {
    render(<NewsletterComposer />);
    const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
    for (const action of ["Remove Related reading", "Reset", "ICYMI"]) {
      click(/Add Related reading/);
      const view = screen.getByRole("button", { name: "View section" });
      click(action);
      expect(view).not.toBeInTheDocument();
    }
    click("Weekly issue");
    expect(screen.queryByRole("button", { name: "View section" })).toBeNull();
  });

  it("announces reorder and remove actions without making the composer live", () => {
    render(<NewsletterComposer />);

    fireEvent.click(
      screen.getByRole("button", { name: /Add Related reading block/ }),
    );
    const status = screen.getByRole("status");

    fireEvent.click(
      screen.getByRole("button", { name: "Move Related reading up" }),
    );
    expect(status).toHaveTextContent("Moved Related reading up.");

    fireEvent.click(
      screen.getByRole("button", { name: "Remove Related reading" }),
    );
    expect(status).toHaveTextContent("Removed Related reading.");
  });
});
