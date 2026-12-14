"use client";

import { type CSSProperties, type ReactNode } from "react";
import { PORTRAIT_DESK_QUERY } from "@/lib/myles-97/viewport";
import lightTablePower from "../../../public/desk-scene/light-table/power.json";
import projections from "../../../public/desk-scene/projections.json";
import { LightTablePaper } from "./light-table-paper";
import { defaultSceneId, studioScenes, type SceneId } from "./studio-scenes";

type ScreenVariables = CSSProperties & Record<`--${string}`, string | number>;

// Blender's orthographic camera gives each screen an affine projection. Keep HTML
// on the glass as the room scales, including when the portrait camera takes over.
function glassVariables(points: number[][], aspect: number, camera: string): ScreenVariables {
  const [tl, tr, br] = points;
  const width = tr[0] - tl[0];
  const height = br[1] - tr[1];
  const slope = (tr[1] - tl[1]) / (width * aspect);
  const lean = ((br[0] - tr[0]) * aspect) / height;
  const centerX = (tl[0] + br[0]) / 2;
  const centerY = (tl[1] + br[1]) / 2;
  // Center and straighten the physical aperture, then cover the film in both axes.
  // Extra coverage keeps the rounded CRT corners outside the viewport at handoff.
  const scaleToWidth = 1 / ((1 - slope * lean) * width);
  const zoom = 1.08 / ((1 - slope * lean) * Math.min(width, height));
  return {
    [`--${camera}-left`]: `${100 * tl[0]}%`,
    [`--${camera}-top`]: `${100 * tl[1]}%`,
    [`--${camera}-width`]: `${100 * width}%`,
    [`--${camera}-height`]: `${100 * height}%`,
    [`--${camera}-slope`]: slope,
    [`--${camera}-lean`]: lean,
    [`--${camera}-pivot`]: `${100 * centerX}% ${100 * centerY}%`,
    [`--${camera}-shift-x`]: `${100 * (0.5 - centerX)}%`,
    [`--${camera}-shift-y`]: `${100 * (0.5 - centerY)}%`,
    [`--${camera}-zoom`]: zoom,
    [`--${camera}-width-zoom`]: scaleToWidth,
  };
}
type GlassProjection = { wide: number[][]; pocket: number[][] };
const projectionByScene: Record<string, GlassProjection> = projections;

export function StudioDesk({ children, direction, sceneId = defaultSceneId, powerControlId, ambient = false }: {
  children?: ReactNode;
  direction: "in" | "out" | "still";
  sceneId?: SceneId;
  powerControlId?: string;
  ambient?: boolean;
}) {
  const scene = studioScenes[sceneId];
  const projection = projectionByScene[sceneId];
  const geometry: ScreenVariables = {
    ...glassVariables(projection.wide, 1.6, "wide"),
    ...glassVariables(projection.pocket, 0.5, "pocket"),
    "--desk-signal": `url("${scene.path}/${scene.signal}")`,
  };
  if (sceneId === "light-table") {
    for (const camera of ["wide", "pocket"] as const) {
      const [x, y] = lightTablePower[camera];
      geometry[`--${camera}-power-x`] = `${x * 100}%`;
      geometry[`--${camera}-power-y`] = `${y * 100}%`;
    }
  }
  return (
    <div className="desk-view" data-direction={direction} data-scene={sceneId} style={geometry} aria-hidden="true">
      <div className="desk-film">
        <div className="desk-camera">
          <picture>
            <source media={PORTRAIT_DESK_QUERY} srcSet={`${scene.path}/pocket.webp`} />
            <img src={`${scene.path}/wide.webp`} alt="" width="2304" height="1440" fetchPriority="high" />
          </picture>
          {ambient && <LightTablePaper />}
          {sceneId === "light-table" && (
            <picture className="desk-power-feedback">
              <source media={PORTRAIT_DESK_QUERY} srcSet={`${scene.path}/power-on-pocket.webp`} width={54} height={40} />
              <img src={`${scene.path}/power-on-wide.webp`} alt="" width={120} height={64} />
            </picture>
          )}
          {sceneId === "light-table" && powerControlId && (
            <label className="desk-power-target" htmlFor={powerControlId} />
          )}
          <div className="desk-glass">
            {ambient && <span className="desk-phosphor" />}
            {sceneId === "light-table" && direction === "in" && (
              <>
                <span className="desk-terminal">C:\&gt;<span>MDT.EXE</span></span>
                <span className="desk-registration" />
                <span className="desk-beam" />
                <span className="desk-raster" />
              </>
            )}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
