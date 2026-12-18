import { DEFAULT_FILTERS, type Filters } from "./filters";

export const PAGE_SIZE = 12;
const demo = "/work/navi/demo";
const sorts = ["recommended", "rating", "price-asc", "price-desc"] as const;
export type SortKey = typeof sorts[number];
type Params = Pick<URLSearchParams, "get" | "getAll"> | null;
type FeedSelection = { activeCategory: string | null; sort: SortKey; filters: Filters };

export function readVisibleCount(params: Params, total: number) {
  const count = Number(params?.get("show"));
  if (!Number.isSafeInteger(count) || count <= PAGE_SIZE) return PAGE_SIZE;
  return Math.min(count, total);
}

// Both Back paths use the same selection, including any extra batches loaded.
export function listingLink(slug: string, query: string, feed?: FeedSelection, visibleCount = PAGE_SIZE) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  params.set("from", feed ? "explore" : "search");
  if (visibleCount > PAGE_SIZE) params.set("show", String(visibleCount));
  if (feed) {
    if (feed.activeCategory) params.set("category", feed.activeCategory);
    if (feed.sort !== "recommended") params.set("sort", feed.sort);
    for (const key of ["price", "duration", "group"] as const) {
      if (feed.filters[key] !== "any") params.set(key, feed.filters[key]);
    }
    for (const key of ["languages", "neighborhoods"] as const) {
      for (const value of feed.filters[key]) params.append(key, value);
    }
  }
  return demo + "/experience/" + slug + "?" + params;
}

export function resultsLink(params: Params, slug?: string) {
  const explore = params?.get("from") === "explore";
  const selection = new URLSearchParams();
  const keys = explore
    ? ["q", "category", "sort", "price", "duration", "group", "languages", "neighborhoods"]
    : ["q"];
  for (const key of keys) {
    for (const value of params?.getAll(key) ?? []) selection.append(key, value);
  }
  const count = readVisibleCount(params, Number.MAX_SAFE_INTEGER);
  if (count > PAGE_SIZE) selection.set("show", String(count));
  if (slug && (explore || params?.get("from") === "search")) selection.set("at", slug);
  return demo + (explore ? "" : "/search") + (selection.size ? "?" + selection : "");
}

export function listingNavigation(slug: string, query: string, visibleCount: number, feed?: FeedSelection) {
  const href = listingLink(slug, query, feed, visibleCount);
  return {
    href,
    onNavigate() {
      // Save the list entry just before leaving, without adding history for every keystroke.
      const params = new URL(href, window.location.origin).searchParams;
      window.history.replaceState(null, "", resultsLink(params, slug));
    },
  };
}

export function readSelection(params: Params, categories: string[], languages: string[], neighborhoods: string[]): FeedSelection {
  const category = params?.get("category");
  return {
    activeCategory: category && categories.includes(category) ? category : null,
    sort: sorts.find((s) => s === params?.get("sort")) ?? "recommended",
    filters: {
      price: (["under30", "30to60", "over60"] as const).find((v) => v === params?.get("price")) ?? DEFAULT_FILTERS.price,
      duration: (["under2h", "halfDay", "fullDay"] as const).find((v) => v === params?.get("duration")) ?? DEFAULT_FILTERS.duration,
      group: (["small", "large"] as const).find((v) => v === params?.get("group")) ?? DEFAULT_FILTERS.group,
      languages: languages.filter((v) => params?.getAll("languages").includes(v)),
      neighborhoods: neighborhoods.filter((v) => params?.getAll("neighborhoods").includes(v)),
    },
  };
}
