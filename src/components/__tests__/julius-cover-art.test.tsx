import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { JuliusCoverFace } from "@/components/myles-97/julius-cover-art";
import { LOCAL_WORKSTATION_KEY } from "@/lib/myles-97/persistence";
import { PROJECT_ENTER_COMPLETE } from "@/lib/project-enter";

describe("Julius reader cover motion", () => {
  const observe = vi.fn();
  let preference: EventTarget & { matches: boolean };
  let intersect: (ratio: number) => void;

  beforeEach(() => {
    observe.mockClear();
    preference = Object.assign(new EventTarget(), { matches: false });
    vi.stubGlobal("matchMedia", () => preference);
    vi.stubGlobal("IntersectionObserver", class {
      observe = observe;
      disconnect() {}
      constructor(callback: IntersectionObserverCallback) {
        intersect = ratio => callback(
          [{ isIntersecting: ratio > 0, intersectionRatio: ratio } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
    });
  });

  afterEach(() => {
    document.documentElement.classList.remove("project-enter-lock");
    window.history.replaceState(null, "", window.location.pathname);
    localStorage.removeItem(LOCAL_WORKSTATION_KEY);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("waits for the opening window and visible cover, then registers all six specimens together", () => {
    document.documentElement.classList.add("project-enter-lock");
    render(<JuliusCoverFace project="julius-design-system" animated />);
    const cover = screen.getByRole("img", { name: /specimen sheet/ });
    expect(observe).not.toHaveBeenCalled();
    expect(cover.querySelectorAll('[data-ink="specimens"] > use')).toHaveLength(6);
    document.documentElement.classList.remove("project-enter-lock");
    window.dispatchEvent(new Event(PROJECT_ENTER_COMPLETE));
    expect(observe).toHaveBeenCalledWith(cover);
    intersect(0.1);
    expect(cover).not.toHaveAttribute("data-entered");
    intersect(0.2);
    expect(cover).toHaveAttribute("data-entered", "true");
  });

  it("finishes an active atlas on reduced motion without replaying when full motion returns", () => {
    render(<JuliusCoverFace project="julius-website" animated />);
    const cover = screen.getByRole("img", { name: /labor market atlas/ });
    intersect(1);
    expect(cover).toHaveAttribute("data-entered");
    localStorage.setItem(LOCAL_WORKSTATION_KEY, JSON.stringify({ version: 1, displayPreferences: { reduceMotion: true } }));
    window.dispatchEvent(new StorageEvent("storage", { key: LOCAL_WORKSTATION_KEY }));
    expect(cover).not.toHaveAttribute("data-entered");
    localStorage.removeItem(LOCAL_WORKSTATION_KEY);
    window.dispatchEvent(new StorageEvent("storage", { key: LOCAL_WORKSTATION_KEY }));
    intersect(1);
    expect(cover).not.toHaveAttribute("data-entered");
  });

  it("leaves the opening settled when the system preference changes mid-animation", () => {
    render(<JuliusCoverFace project="julius-design-system" animated />);
    const cover = screen.getByRole("img", { name: /specimen sheet/ });
    intersect(1);
    preference.matches = true;
    preference.dispatchEvent(new Event("change"));
    expect(cover).not.toHaveAttribute("data-entered");
    preference.matches = false;
    preference.dispatchEvent(new Event("change"));
    intersect(1);
    expect(cover).not.toHaveAttribute("data-entered");
  });

  it("rechecks visibility on foreground and leaves a visit to a chapter settled", () => {
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    render(<JuliusCoverFace project="julius-design-system" animated />);
    const cover = screen.getByRole("img", { name: /specimen sheet/ });
    expect(observe).not.toHaveBeenCalled();
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(observe).toHaveBeenCalledWith(cover);
    window.history.replaceState(null, "", "#shared-timing");
    window.dispatchEvent(new Event("hashchange"));
    intersect(1);
    expect(cover).not.toHaveAttribute("data-entered");
  });

  it("keeps the original artwork available for thumbnails and direct chapter links", () => {
    const { container, rerender } = render(<JuliusCoverFace project="julius-design-system" />);
    expect(container.querySelector("img")).toHaveAttribute("src", "/projects/preview-art/julius/system-cover.webp");
    expect(container.querySelector("svg")).toBeNull();
    window.history.replaceState(null, "", "#shared-timing");
    rerender(<JuliusCoverFace project="julius-design-system" animated />);
    expect(observe).not.toHaveBeenCalled();
    expect(screen.getByRole("img", { name: /specimen sheet/ })).not.toHaveAttribute("data-entered");
  });
});
