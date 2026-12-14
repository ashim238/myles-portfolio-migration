import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BootSequence,
  MYLES97_BOOT_MAX_MS,
} from "@/components/myles-97/boot-sequence";

const myles97Css = readFileSync(
  resolve(process.cwd(), "src/app/styles/myles-97.css"),
  "utf8",
);

describe("Myles 98 BootSequence", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: false,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } as MediaQueryList);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("provides an explicit skip action and completes only once", () => {
    const onComplete = vi.fn();
    render(<BootSequence eligible onComplete={onComplete} />);

    expect(screen.getByRole("dialog", { name: "Starting Myles 98" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Skip boot/ }));

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();

    act(() => vi.advanceTimersByTime(MYLES97_BOOT_MAX_MS + 100));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("finishes the Light Table camera move automatically", () => {
    const onComplete = vi.fn();
    render(<BootSequence eligible onComplete={onComplete} />);

    act(() => vi.advanceTimersByTime(MYLES97_BOOT_MAX_MS - 1));
    expect(onComplete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("resumes the desktop if history restores an entrance in progress", () => {
    const onComplete = vi.fn();
    render(<BootSequence eligible onComplete={onComplete} />);
    fireEvent(window, new PageTransitionEvent("pageshow", { persisted: true }));
    expect(onComplete).toHaveBeenCalledWith("automatic");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("finishes a backgrounded boot so returning to the tab cannot reveal a partial bar", () => {
    const onComplete = vi.fn();
    render(<BootSequence eligible onComplete={onComplete} />);
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => vi.runAllTimers());
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith("automatic");
  });

  it("waits for the scene to decode and releases a stalled image", () => {
    const original = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "decode");
    Object.defineProperty(HTMLImageElement.prototype, "decode", {
      configurable: true, value: () => new Promise<void>(() => undefined),
    });
    try {
      const onComplete = vi.fn();
      const { container } = render(<BootSequence eligible onComplete={onComplete} />);
      expect(container.querySelector(".desk-view")).toHaveAttribute("data-direction", "still");
      expect(screen.getByRole("button", { name: /Skip boot/ })).toBeEnabled();
      act(() => vi.runAllTimers());
      expect(onComplete).toHaveBeenCalledWith("automatic");
      expect(screen.queryByRole("dialog")).toBeNull();
    } finally {
      if (original) Object.defineProperty(HTMLImageElement.prototype, "decode", original);
      else Reflect.deleteProperty(HTMLImageElement.prototype, "decode");
    }
  });

  it("opens on the proofing terminal and limits the ink registration to that scene", () => {
    const onComplete = vi.fn();
    const { container, rerender } = render(<BootSequence eligible onComplete={onComplete} />);

    expect(container.querySelector(".desk-view")).toHaveAttribute("data-scene", "light-table");
    expect(container.querySelector(".desk-registration")).toBeInTheDocument();
    expect(container.querySelector(".desk-terminal")?.textContent).toBe("C:\\>MDT.EXE");
    expect(container.querySelector(".desk-beam")).toBeInTheDocument();
    expect(container.querySelector(".desk-raster")).toBeInTheDocument();

    rerender(<BootSequence eligible sceneId="road-case" onComplete={onComplete} />);
    expect(container.querySelector(".desk-view")).toHaveAttribute("data-scene", "road-case");
    expect(container.querySelector(".desk-registration")).toBeNull();
    expect(container.querySelector(".desk-terminal, .desk-beam, .desk-raster")).toBeNull();
  });

  it("keeps the registered MDT on the glass while its caption appears", () => {
    const { container, rerender } = render(
      <BootSequence eligible onComplete={vi.fn()} />,
    );

    expect(container.querySelector<HTMLElement>(".desk-view")?.style.getPropertyValue("--desk-signal")).toContain("/light-table/crt-signal.webp");
    expect(container.querySelector(".myles97-boot-mark")).toBeNull();
    expect(screen.getByText("Myles Designs Things")).toBeInTheDocument();

    rerender(<BootSequence eligible sceneId="darkroom" onComplete={vi.fn()} />);
    expect(container.querySelector(".myles97-boot-mark")).toHaveTextContent("MDT");
    expect(screen.getByText("MDT BIOS v0.98")).toBeInTheDocument();
  });

  it("keeps Tab predictable and exposes Escape as the keyboard exit", () => {
    const onComplete = vi.fn();
    render(<BootSequence eligible onComplete={onComplete} />);

    expect(screen.getByRole("button", { name: /Skip boot/ })).toHaveFocus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(onComplete).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("renders a decorative sixteen-segment classic progress bar", () => {
    const { container } = render(
      <BootSequence eligible onComplete={vi.fn()} />,
    );

    const progress = container.querySelector(".myles97-boot-progress");
    expect(progress).toHaveAttribute("aria-hidden", "true");
    expect(
      progress?.querySelectorAll(".myles97-boot-progress-segment"),
    ).toHaveLength(16);
  });

  it("paints an empty track after a late caption and fills in order even after a dropped frame", () => {
    let nextFrame: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation(callback => {
      nextFrame = callback;
      return 1;
    });
    function paint(time: number) {
      const callback = nextFrame;
      nextFrame = undefined;
      expect(callback).toBeDefined();
      act(() => callback!(time));
    }
    const { container } = render(<BootSequence eligible onComplete={vi.fn()} />);
    const panel = container.querySelector(".myles97-boot-panel")!;
    const segments = Array.from(panel.querySelectorAll(".myles97-boot-progress-segment"));
    const lit = () => segments.filter(segment => segment.hasAttribute("data-filled"));
    // React listens for the prefixed event in jsdom, which lacks AnimationEvent.
    const fadeEnd = "AnimationEvent" in window ? "animationend" : "webkitAnimationEnd";
    act(() => vi.advanceTimersByTime(1600));
    fireEvent(panel.querySelector("strong")!, new Event(fadeEnd, { bubbles: true }));
    expect(nextFrame).toBeUndefined();
    fireEvent(panel, new Event(fadeEnd, { bubbles: true }));
    paint(1600);
    expect(lit()).toHaveLength(0);
    paint(1640);
    expect(lit()).toEqual(segments.slice(0, 1));
    paint(1900);
    expect(lit()).toEqual(segments.slice(0, 2));
    for (let index = 1; index <= 14; index++) paint(1900 + index * 40);
    expect(lit()).toEqual(segments);
    expect(nextFrame).toBeUndefined();
  });

  it("leaves every segment visible when motion is reduced", () => {
    const systemReducedStart = myles97Css.indexOf(
      "@media (prefers-reduced-motion: reduce)",
    );
    const savedReducedStart = myles97Css.indexOf(
      '[data-m97-motion="reduce"]',
      systemReducedStart,
    );
    const systemReducedRules = myles97Css.slice(
      systemReducedStart,
      savedReducedStart,
    );
    const savedReducedRules = myles97Css.slice(savedReducedStart);
    const segmentRule = myles97Css.match(
      /\.myles97-boot-progress-segment\s*\{([\s\S]*?)\n\}/,
    )?.[1];

    expect(segmentRule).toMatch(/opacity:\s*0/);
    expect(myles97Css).toMatch(/\.myles97-boot-progress-segment\[data-filled\]\s*\{\s*opacity:\s*1/);
    for (const reducedRules of [systemReducedRules, savedReducedRules]) {
      expect(reducedRules).toContain(".myles97-boot-progress-segment");
      expect(reducedRules).toMatch(/animation:\s*none\s*!important/);
      expect(reducedRules).toMatch(/opacity:\s*1/);
    }
  });

  it("bypasses the presentation for reduced motion", () => {
    vi.mocked(window.matchMedia).mockReturnValue({
      matches: true,
    } as MediaQueryList);
    const onComplete = vi.fn();

    render(<BootSequence eligible onComplete={onComplete} />);

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("also respects the saved Myles 98 reduced-motion preference", () => {
    const onComplete = vi.fn();
    render(
      <BootSequence eligible reduceMotion onComplete={onComplete} />,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
