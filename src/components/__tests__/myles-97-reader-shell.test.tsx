import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReaderShell } from "@/components/myles-97/reader-shell";
import { LOCAL_WORKSTATION_KEY } from "@/lib/myles-97/persistence";
import {
  PROJECT_RETURN_REQUEST,
  saveProjectReturnSnapshot,
  type ProjectReturnSnapshot,
} from "@/lib/project-enter";

const snapshot: ProjectReturnSnapshot = {
  version: 1,
  slug: "fresh-greens",
  rect: { top: 64, left: 160, width: 720, height: 520 },
  borderRadius: "0px",
  visual: {
    type: "program",
    programId: "fresh-greens",
    appName: "Fresh Greens.exe",
    title: "Fresh Greens",
    cover: { type: "image", src: "/projects/fresh-greens/cover.png" },
  },
};

describe("ReaderShell", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.removeItem(LOCAL_WORKSTATION_KEY);
    window.history.replaceState(null, "", window.location.pathname);
    vi.unstubAllGlobals();
  });

  it("arms the chapter sequence only on a fresh viewport entry and leaves chapter links stable", () => {
    let intersect: (target: Element, isIntersecting: boolean) => void;
    const observe = vi.fn();
    const unobserve = vi.fn();
    vi.stubGlobal("IntersectionObserver", class {
      observe = observe;
      unobserve = unobserve;
      disconnect() {}
      constructor(callback: IntersectionObserverCallback) {
        intersect = (target, isIntersecting) => callback(
          [{ target, isIntersecting } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
    });
    const { container } = render(
      <ReaderShell slug="navi" title="Navi">
        {["visible", "scroll", "linked", "focused", "heading"].map(id =>
          <article key={id} id={id} className="project-chapter" tabIndex={-1}>
            <header className="chapter-opening"><h2 id={`${id}-title`}>{id}</h2></header>
          </article>
        )}
      </ReaderShell>,
    );
    const [visible, scroll, linked, focused, heading] = container.querySelectorAll(".chapter-opening h2");
    expect(observe).toHaveBeenCalledTimes(5);
    intersect!(visible, true);
    expect(visible).not.toHaveAttribute("data-reader-arrival");
    // Entering from the Projects window gives the reader itself keyboard focus.
    const main = screen.getByRole("main");
    main.tabIndex = -1;
    main.focus();
    expect(document.activeElement).toBe(main);
    intersect!(scroll, false);
    intersect!(scroll, true);
    expect(scroll).toHaveAttribute("data-reader-arrival", "chapter");
    expect(unobserve).toHaveBeenCalledWith(scroll);

    window.history.replaceState(null, "", "#linked");
    intersect!(linked, false);
    intersect!(linked, true);
    expect(linked).not.toHaveAttribute("data-reader-arrival");
    focused.closest("article")!.focus();
    intersect!(focused, false);
    intersect!(focused, true);
    expect(focused).not.toHaveAttribute("data-reader-arrival");
    window.history.replaceState(null, "", "#heading-title");
    intersect!(heading, false);
    intersect!(heading, true);
    expect(heading).not.toHaveAttribute("data-reader-arrival");
  });

  it("lets the opening title and its lead arrive together after the project window opens", () => {
    document.documentElement.classList.add("project-enter-lock");
    try {
      render(<ReaderShell slug="navi" title="Navi">
        <h1 className="project-hero-title">Navi</h1>
        <p className="project-hero-lede">Neighborhood discovery</p>
      </ReaderShell>);
      const title = screen.getByRole("heading");
      expect(title).not.toHaveAttribute("data-reader-arrival");
      fireEvent(window, new Event("project-enter-complete"));
      expect(title).toHaveAttribute("data-reader-arrival", "opening");
      expect(screen.getByText("Neighborhood discovery")).toHaveAttribute("data-reader-arrival", "lead");
    } finally {
      document.documentElement.classList.remove("project-enter-lock");
    }
  });

  it("shares the desktop motion preference with exhibits even without an observer", () => {
    localStorage.setItem(LOCAL_WORKSTATION_KEY, JSON.stringify({ version: 1, displayPreferences: { reduceMotion: true } }));
    render(<ReaderShell slug="navi" title="Navi"><h1>Navi</h1></ReaderShell>);
    expect(screen.getByRole("main")).toHaveAttribute("data-reader-motion", "reduce");
    localStorage.removeItem(LOCAL_WORKSTATION_KEY);
    window.dispatchEvent(new StorageEvent("storage", { key: LOCAL_WORKSTATION_KEY }));
    expect(screen.getByRole("main")).toHaveAttribute("data-reader-motion", "full");
  });

  it("renders project app chrome around one semantic case-study main", () => {
    render(
      <ReaderShell slug="fresh-greens" title="Fresh Greens" className="fg-page">
        <h1>Fresh Greens</h1>
        <p>Case-study content</p>
      </ReaderShell>,
    );

    expect(screen.getByRole("banner", { name: "Reader controls" })).toHaveTextContent(
      "Fresh Greens.exe",
    );
    expect(screen.getByRole("link", { name: "Return to Desktop" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("main")).toHaveAttribute(
      "data-reader-mode",
      "fresh-greens",
    );
    expect(screen.getByRole("main")).toHaveClass("project-page", "reader-mode", "fg-page");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Fresh Greens");
  });

  it("dispatches the reverse transition only for a matching saved program", () => {
    saveProjectReturnSnapshot(snapshot);
    const onReturn = vi.fn((event: Event) => event.preventDefault());
    window.addEventListener(PROJECT_RETURN_REQUEST, onReturn);

    render(
      <ReaderShell slug="fresh-greens" title="Fresh Greens">
        <h1>Fresh Greens</h1>
      </ReaderShell>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Return to Desktop" }));
    expect(onReturn).toHaveBeenCalledTimes(1);
    window.removeEventListener(PROJECT_RETURN_REQUEST, onReturn);
  });

  it("keeps direct and mismatched project visits on native desktop navigation", () => {
    saveProjectReturnSnapshot(snapshot);
    const onReturn = vi.fn((event: Event) => event.preventDefault());
    window.addEventListener(PROJECT_RETURN_REQUEST, onReturn);

    render(
      <ReaderShell slug="navi" title="Navi">
        <h1>Navi</h1>
      </ReaderShell>,
    );

    const link = screen.getByRole("link", { name: "Return to Desktop" });
    expect(link).toHaveAttribute("href", "/");
    fireEvent.click(link, { ctrlKey: true });
    expect(onReturn).not.toHaveBeenCalled();
    window.removeEventListener(PROJECT_RETURN_REQUEST, onReturn);
  });
});
