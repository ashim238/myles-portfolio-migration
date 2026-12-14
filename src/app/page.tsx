import "./styles/studio-desk.css";
import { Myles97Shell } from "@/components/myles-97/myles-97-shell";
import { getPublishedProjects, playEntries } from "@/lib/content";
import { buildProgramRegistry } from "@/lib/myles-97/programs";
import { defaultSceneId, sceneIds, sceneStorageKey, studioScenes } from "@/components/myles-97/studio-scenes";
import { POCKET_97_QUERY, PORTRAIT_DESK_QUERY } from "@/lib/myles-97/viewport";
import { LOCAL_WORKSTATION_KEY } from "@/lib/myles-97/persistence";

// Choose the entrance before the desktop paints. A case-study return should
// resume the desktop, even when the browser restores it in a new document.
const prepareDesk = `(function () {
  if (window.__myles98DeskPrepared) return;
  window.__myles98DeskPrepared = true;
  var id = window.location.hash.slice(1);
  var scenes = ${JSON.stringify(studioScenes)};
  var valid = ${JSON.stringify(sceneIds)};
  var parked = valid.includes(id);
  var pocket = window.matchMedia(${JSON.stringify(POCKET_97_QUERY)}).matches;
  if (!parked) {
    if (pocket || id || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var nav = window.performance.getEntriesByType?.("navigation")[0];
    if (nav && (nav.type === "back_forward" || new URL(nav.name).pathname !== location.pathname)) return;
    if (nav?.type !== "reload" && document.referrer && new URL(document.referrer).origin === location.origin) return;
    try { id = sessionStorage.getItem("${sceneStorageKey}"); } catch {}
  }
  var scene = scenes[valid.includes(id) ? id : "${defaultSceneId}"];
  var root = document.documentElement;
  var portrait = window.matchMedia(${JSON.stringify(PORTRAIT_DESK_QUERY)}).matches;
  var plate = scene.path + (portrait ? "/pocket.webp" : "/wide.webp");
  function preload(src, priority, mask) {
    var link = document.createElement("link");
    link.rel = "preload"; link.as = "image"; link.href = src; link.fetchPriority = priority;
    if (mask) link.crossOrigin = "anonymous";
    document.head.append(link);
  }
  try {
    var saved = JSON.parse(localStorage.getItem("${LOCAL_WORKSTATION_KEY}"));
    if (!parked && saved?.version === 1 && saved.displayPreferences?.reduceMotion === true) return;
  } catch {}
  root.style.setProperty("--first-desk-color", scene === scenes["light-table"] ? "#cecac1" : "#1d2524");
  root.style.setProperty("--first-desk", 'url("' + plate + '")');
  preload(plate, "high");
  if (!pocket && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !saved?.displayPreferences?.reduceMotion) {
    preload(scene.path + "/" + scene.signal, "low");
    if (scene === scenes["light-table"]) preload(scene.path + "/crt-registration.webp", "low", true);
  }
  root.setAttribute("data-m97-cold-boot", "pending");
  // Release the server-rendered portfolio if hydration stalls.
  window.setTimeout(function () {
    if (document.querySelector(".myles97-shell[data-m97-initializing]")) {
      root.setAttribute("data-m97-cold-boot", "expired");
    }
  }, 3500);
})();`;

export default async function Home() {
  const projects = await getPublishedProjects();
  const looseParts = playEntries.map(({ slug, title, medium, state }) => ({
    slug,
    title,
    medium,
    state,
  }));

  return (
    <>
      <script id="prepare-studio-desk" dangerouslySetInnerHTML={{ __html: prepareDesk }} />
      <Myles97Shell programs={buildProgramRegistry(projects)} looseParts={looseParts} />
    </>
  );
}
