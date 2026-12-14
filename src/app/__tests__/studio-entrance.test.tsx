import { runInNewContext } from "node:vm";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { POCKET_97_QUERY } from "@/lib/myles-97/viewport";

vi.mock("@/lib/content", () => ({ getPublishedProjects: async () => [], playEntries: [] }));
vi.mock("@/components/myles-97/myles-97-shell", () => ({ Myles97Shell: () => null }));

let script: string;
beforeAll(async () => {
  const html = new DOMParser().parseFromString(renderToStaticMarkup(await Home()), "text/html");
  script = html.getElementById("prepare-studio-desk")!.textContent!;
});

type Arrival = {
  entry?: string;
  type?: string;
  hash?: string;
  referrer?: string;
  pocket?: boolean;
  reduced?: boolean;
  savedReduce?: boolean;
};

function prepare({ entry = "/", type = "navigate", hash = "", referrer = "", pocket, reduced, savedReduce }: Arrival) {
  const origin = "https://portfolio.test";
  const doc = document.implementation.createHTMLDocument();
  Object.defineProperty(doc, "referrer", { value: referrer && new URL(referrer, origin).href });
  const context = {
    location: new URL("/" + hash, origin), URL, document: doc,
    window: {
      location: new URL("/" + hash, origin),
      performance: { getEntriesByType: () => [{ name: new URL(entry, origin).href, type }] },
      matchMedia: (query: string) => ({ matches: query === POCKET_97_QUERY ? pocket : query.includes("reduced-motion") && reduced }),
      setTimeout: () => undefined,
    },
    localStorage: { getItem: () => JSON.stringify({ version: 1, bootCompleted: true, displayPreferences: { reduceMotion: savedReduce } }) },
    sessionStorage: { getItem: () => null },
  };
  const run = () => runInNewContext(script, context);
  run();
  return { doc, run };
}

describe("first-paint studio entrance", () => {
  it.each<Arrival>([{}, { type: "reload" }, { referrer: "https://search.example/" }])("prepares the first frame for a desktop arrival %j", arrival => {
    const { doc, run } = prepare(arrival);
    expect(doc.documentElement.dataset.m97ColdBoot).toBe("pending");
    const plate = doc.querySelector<HTMLLinkElement>('link[rel="preload"]');
    expect(plate?.getAttribute("href")).toBe("/desk-scene/light-table/wide.webp");
    expect(plate?.fetchPriority).toBe("high");
    expect(doc.querySelector('link[href$="/crt-signal.webp"]')).toBeTruthy();
    expect(doc.querySelector<HTMLLinkElement>('link[href$="/crt-registration.webp"]')?.crossOrigin).toBe("anonymous");
    delete doc.documentElement.dataset.m97ColdBoot;
    run();
    expect(doc.documentElement.dataset.m97ColdBoot).toBeUndefined();
  });

  it.each<Arrival>([
    { pocket: true }, { reduced: true }, { savedReduce: true },
    { hash: "#projects" }, { type: "back_forward" }, { entry: "/work/navi" }, { referrer: "/work/navi" },
  ])("leaves the requested desktop or Reader return available immediately %j", arrival => {
    const { doc } = prepare(arrival);
    expect(doc.documentElement.dataset.m97ColdBoot).toBeUndefined();
    expect(doc.querySelector('link[rel="preload"]')).toBeNull();
  });

  it("honors an explicit scene link on Pocket with reduced motion", () => {
    const { doc } = prepare({ hash: "#light-table", pocket: true, reduced: true });
    expect(doc.documentElement.dataset.m97ColdBoot).toBe("pending");
    expect(doc.querySelectorAll('link[rel="preload"]')).toHaveLength(1);
  });
});
