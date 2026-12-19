import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useReturnedCard } from "../use-returned-card";
import { listingLink, listingNavigation, readSelection, readVisibleCount, resultsLink } from "../result-links";
import { DEFAULT_FILTERS } from "../filters";

const params = (href: string) => new URL(href, "https://example.org").searchParams;

describe("Navi return to results", () => {
  it("restores the search and filters from Explore", () => {
    const selection = {
      activeCategory: "Cooking",
      sort: "price-asc" as const,
      filters: { ...DEFAULT_FILTERS, price: "over60" as const, languages: ["English", "Greek"], neighborhoods: ["Astoria", "Bed-Stuy"] },
    };
    const link = resultsLink(params(listingLink("pastry", "cooking in Astoria", selection)));
    expect(link).toMatch(/^\/work\/navi\/demo\?/);
    expect(params(link).get("q")).toBe("cooking in Astoria");
    expect(readSelection(params(link), ["Cooking"], ["English", "Greek", "Spanish"], ["Astoria", "Bed-Stuy"])).toEqual(selection);
  });

  it.each(["explore", "search"])("saves one return point for both Back paths in %s", (view) => {
    const feed = view === "explore"
      ? { activeCategory: null, sort: "rating" as const, filters: DEFAULT_FILTERS }
      : undefined;
    const navigation = listingNavigation("birding-walk", "walk", 24, feed);
    const link = resultsLink(params(navigation.href), "birding-walk");
    const previous = window.location.href;
    const length = history.length;
    try {
      navigation.onNavigate();
      expect(location.pathname + location.search).toBe(link);
      expect(history.length).toBe(length);
      expect(params(link).get("at")).toBe("birding-walk");
      expect(params(link).get("q")).toBe("walk");
      expect(readVisibleCount(params(link), 37)).toBe(24);
      expect(params(link).get("sort")).toBe(feed?.sort ?? null);
    } finally {
      history.replaceState(null, "", previous);
    }
  });

  it("returns focus after the page transition without stealing it from the search box", () => {
    const frames: FrameRequestCallback[] = [];
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation(fn => frames.push(fn));
    const main = document.createElement("main");
    main.tabIndex = -1;
    main.innerHTML = '<ul><li id="search-result-walk"><a href="#walk">Walk</a></li></ul><input type="search">';
    document.body.append(main);
    try {
      const { unmount } = renderHook(() => useReturnedCard("walk"));
      frames.shift()?.(0);
      main.focus();
      frames.shift()?.(16);
      expect(main.querySelector("a")).toHaveFocus();
      unmount();

      renderHook(() => useReturnedCard("walk"));
      frames.shift()?.(32);
      main.querySelector("input")?.focus();
      frames.shift()?.(48);
      expect(main.querySelector("input")).toHaveFocus();
    } finally {
      main.remove();
      raf.mockRestore();
    }
  });

  it("limits restored batches to available cards and ignores malformed counts", () => {
    expect(readVisibleCount(params("?show=9999"), 37)).toBe(37);
    for (const count of ["", "-12", "13.5", "Infinity", "oops"]) {
      expect(readVisibleCount(params("?show=" + count), 37)).toBe(12);
    }
  });

  it("returns to the filtered map and ignores unexpected destinations and filter values", () => {
    expect(resultsLink(params(listingLink("pastry", "Arts & crafts")))).toBe("/work/navi/demo/search?q=Arts+%26+crafts");
    const unknown = params("?from=https://example.org&price=unknown&category=other");
    expect(resultsLink(unknown)).toBe("/work/navi/demo/search");
    expect(readSelection(unknown, [], [], [])).toEqual({ activeCategory: null, sort: "recommended", filters: DEFAULT_FILTERS });
  });
});
