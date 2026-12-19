import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { ComponentType } from "react";

vi.mock("next/dynamic", () => ({
  default: (
    factory: () => Promise<{ default: ComponentType<Record<string, unknown>> }>,
    opts?: unknown,
  ) => {
    void opts;
    let ResolvedComponent: ComponentType<Record<string, unknown>> | null = null;
    factory().then((mod) => {
      ResolvedComponent = mod.default;
    });
    const DynamicStub = (props: Record<string, unknown>) => {
      if (!ResolvedComponent) return null;
      return <ResolvedComponent {...props} />;
    };
    DynamicStub.displayName = "DynamicStub";
    return DynamicStub;
  },
}));

vi.mock("@/components/navi/demo/Map.client", () => ({
  default: () => <div data-testid="map-mock" />,
}));

// Test the pure inner view directly. The server page is a thin bridge that
// resolves params and computes the booking/review dates handed in here.
import { ExperienceView } from "@/app/work/navi/(minisite)/demo/experience/[slug]/ExperienceView";
import { EXPERIENCES, type Experience } from "@/lib/navi/demo-data";
import { neighborhoodSlug } from "@/lib/navi/neighborhoods";
import { getUpcomingSessions, formatRelativeMonth } from "@/lib/navi/calendar";

// Mirror what the server page passes the view: dates and review months computed
// from today. None of the assertions below depend on the specific dates.
function viewProps(exp: Experience) {
  const now = new Date();
  return {
    experience: exp,
    dates: getUpcomingSessions(exp.sessions, exp.upcomingCount, now),
    reviewDates: exp.reviewsList.map((r) => formatRelativeMonth(r.monthsAgo, now)),
  };
}

describe("Experience page", () => {
  const e = EXPERIENCES[0];

  it("renders title, gallery, Learn/Plan/Go sections, and booking card", () => {
    render(<ExperienceView {...viewProps(e)} />);
    expect(screen.getByRole("heading", { level: 1, name: e.title })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Sections" })).toBeInTheDocument();
    for (const [label, heading] of [["Learn", "About this experience"], ["Plan", "Plan your visit"], ["Go", "Meeting point"]]) {
      const button = screen.getByRole("button", { name: label });
      expect(button.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 2, name: heading }).closest("section")?.id).toBe(label.toLowerCase());
    }
    expect(screen.getByRole("button", { name: "Reserve now" })).toBeInTheDocument();
  });

  it("renders the impact statement and transit options on the same page", () => {
    render(<ExperienceView {...viewProps(e)} />);
    expect(screen.getByText(e.impactStatement)).toBeVisible();
    expect(screen.getByText(/q or r/i)).toBeVisible();
  });

  it("uses the same rating in the overview and reviews without repeating the site notice", () => {
    render(<ExperienceView {...viewProps(e)} />);
    expect(screen.getByRole("heading", { name: "What guests say" })).toBeVisible();
    expect(screen.getAllByText(`Rated ${e.rating} out of 5, ${e.reviews} reviews`)).toHaveLength(2);
    expect(screen.queryByText("Sample reviews for this portfolio demo.")).not.toBeInTheDocument();
  });

  it("marks Learn as the initial active section", () => {
    render(<ExperienceView {...viewProps(e)} />);
    expect(screen.getByRole("button", { name: "Learn" })).toHaveAttribute("aria-current", "true");
  });

  it("links every Hosted-by name to the host page", () => {
    render(<ExperienceView {...viewProps(e)} />);
    const hostLinks = screen.getAllByRole("link", { name: e.host.name });
    expect(hostLinks).toHaveLength(1);
    for (const link of hostLinks) {
      expect(link).toHaveAttribute("href", `/work/navi/demo/host/${e.host.slug}`);
    }
  });

  it("builds both impact cross-links from the experience's real theme", () => {
    const { container } = render(<ExperienceView {...viewProps(e)} />);
    const href = `/work/navi/demo/impact#${e.impactTheme}`;
    // one in the Learn section (ImpactSignal), one in the booking card.
    const links = container.querySelectorAll(`a[href="${href}"]`);
    expect(links.length).toBe(2);
    for (const link of links) {
      expect(link).toHaveAccessibleName(/^Local impact /);
    }
  });

  it("uses each experience's own theme in the impact link, not a fixed value", () => {
    // A second experience with a different theme must produce a different href,
    // proving the link is derived from data rather than hardcoded.
    const other = EXPERIENCES.find((x) => x.impactTheme !== e.impactTheme);
    if (!other) throw new Error("fixture: need two distinct impact themes");
    const { container } = render(<ExperienceView {...viewProps(other)} />);
    expect(
      container.querySelector(`a[href="/work/navi/demo/impact#${other.impactTheme}"]`),
    ).toBeInTheDocument();
  });

  it("links to the neighborhood page from the Go section", () => {
    render(<ExperienceView {...viewProps(e)} />);
    const link = screen.getByRole("link", {
      name: new RegExp(`^Explore ${e.neighborhood}`),
    });
    expect(link).toHaveAttribute(
      "href",
      `/work/navi/demo/neighborhood/${neighborhoodSlug(e.neighborhood)}`,
    );
  });

  it("coalesces repeated scroll events into one animation-frame calculation", () => {
    const frames: FrameRequestCallback[] = [];
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const cancel = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => undefined);

    render(<ExperienceView {...viewProps(e)} />);
    const learn = document.getElementById("learn");
    const plan = document.getElementById("plan");
    const go = document.getElementById("go");
    if (!learn || !plan || !go) throw new Error("fixture: detail sections must render");
    vi.spyOn(learn, "getBoundingClientRect").mockReturnValue({ top: -600 } as DOMRect);
    vi.spyOn(plan, "getBoundingClientRect").mockReturnValue({ top: -300 } as DOMRect);
    vi.spyOn(go, "getBoundingClientRect").mockReturnValue({ top: 20 } as DOMRect);

    fireEvent.scroll(window);
    fireEvent.scroll(window);
    expect(raf).toHaveBeenCalledTimes(1);

    act(() => frames[0](0));
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute("aria-current", "true");

    raf.mockRestore();
    cancel.mockRestore();
  });
});
