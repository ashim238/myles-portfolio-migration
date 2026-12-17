import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PROJECT_ENTER_COMPLETE } from "@/lib/project-enter";
import { HomepageOpening } from "../live-home";

vi.mock("../live-home/canvas-tier", () => ({
  createCanvasTier: () => ({ draw() {}, clear() {}, resize() {}, destroy() {} }),
}));

const opening = (motion: "full" | "reduce") => (
  <main className="reader-mode" data-reader-motion={motion}><HomepageOpening /></main>
);
const frame = vi.fn<(callback: FrameRequestCallback) => number>(() => 1);

beforeEach(() => {
  frame.mockClear();
  vi.stubGlobal("requestAnimationFrame", frame);
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(private callback: IntersectionObserverCallback) {}
    observe() {
      this.callback([{ isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver);
    }
    disconnect() {}
  });
});

afterEach(() => {
  document.documentElement.classList.remove("project-enter-lock");
  window.history.replaceState(null, "", window.location.pathname);
  vi.unstubAllGlobals();
});

it("waits for project entry, then lets readers skip straight to the comparison", () => {
  document.documentElement.classList.add("project-enter-lock");
  const { container } = render(opening("full"));
  expect(container.querySelectorAll("[data-project-enter-cover]")).toHaveLength(1);
  expect(frame).not.toHaveBeenCalled();
  document.documentElement.classList.remove("project-enter-lock");
  window.dispatchEvent(new Event(PROJECT_ENTER_COMPLETE));
  expect(frame).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: /Skip to job comparison/ }));
  expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "50");
  expect(screen.getByRole("button", { name: "Replay motion" })).toBeEnabled();
});

it("shows the federal group once and reveals the five titles within four seconds on a phone", () => {
  const { container } = render(opening("full"));
  const card = container.querySelector(".jul-home-slider");
  const group = container.querySelector(".jul-home-official");
  expect(group).toHaveTextContent("Plumbers, Pipefitters, and Steamfitters");
  expect(group?.querySelectorAll(".jul-home-cluster circle")).toHaveLength(37);
  expect(group?.querySelectorAll("li")).toHaveLength(0);
  expect(container.querySelectorAll(".jul-home-split li")).toHaveLength(5);

  // jsdom reports a zero-width stage, so the phone clock runs.
  let time = 0;
  function advanceTo(ms: number) {
    act(() => {
      while (time < ms) {
        time += 50;
        frame.mock.lastCall![0](time);
      }
    });
  }
  advanceTo(3100);
  expect(card).toHaveStyle("--home-pos: 100%");
  advanceTo(3500);
  expect(card).toHaveStyle("--home-pos: 75%");
  advanceTo(3900);
  expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "50");
  expect(screen.getByRole("button", { name: "Replay motion" })).toBeEnabled();
});

it("keeps a reduced-motion reader's selection and focus when motion is enabled", async () => {
  const { rerender } = render(opening("reduce"));
  const slider = screen.getByRole("slider");
  slider.focus();
  fireEvent.keyDown(slider, { key: "Home" });
  await act(async () => rerender(opening("full")));
  expect(frame).not.toHaveBeenCalled();
  expect(slider).toHaveFocus();
  expect(slider).toHaveAttribute("aria-valuenow", "0");
});

it("opens at the comparison when the reader follows a chapter link", () => {
  window.history.replaceState(null, "", "#homepages");
  render(opening("full"));
  expect(frame).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Play motion" })).toBeEnabled();
  expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "50");
});
