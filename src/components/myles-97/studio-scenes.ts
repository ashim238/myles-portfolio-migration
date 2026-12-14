export const sceneIds = ["road-case", "light-table", "darkroom"] as const;
export type SceneId = typeof sceneIds[number];
export const defaultSceneId: SceneId = "light-table";
export const sceneStorageKey = "myles98-studio-scene";

export function isSceneId(value: string | null): value is SceneId {
  return sceneIds.some(id => id === value);
}

export const studioScenes = {
  "road-case": {
    title: "Road Case",
    path: "/desk-scene",
    signal: "vector-ident.webp",
    description: "A portable graphics workstation sits backstage in an open flight case. The lid holds its CRT. A keyboard and orange trackball sit in the base beside a printed cue pass and a trailing stage cable.",
  },
  "light-table": {
    title: "Light Table",
    path: "/desk-scene/light-table",
    signal: "crt-signal.webp",
    description: "A cream proofing terminal has a blue CRT and a floppy slot. Beside it, the striped MDT is printed in cyan and vermilion on a sheet over the illuminated table.",
  },
  "darkroom": {
    title: "Darkroom",
    path: "/desk-scene/darkroom",
    signal: "signal.webp",
    description: "A smoke-plum CRT sits under a ruby safelight. A silver frame-advance wheel and a curled strip of film rest on the work surface.",
  },
} as const;
