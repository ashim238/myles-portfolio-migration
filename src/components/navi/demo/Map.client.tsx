"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import type { MapMarker } from "./Map";

const HTML_TEXT_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtmlText(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_TEXT_ESCAPES[character]);
}

export default function MapClient({
  center,
  zoom,
  markers,
  selectedId,
  onSelect,
  currentLocation,
  active = true,
  fitToMarkers = false,
}: {
  center: [number, number];
  zoom: number;
  markers: MapMarker[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  currentLocation?: [number, number];
  active?: boolean;
  fitToMarkers?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  // Place markers cluster so a dense city core stays legible; the location dot
  // lives in its own (unclustered) layer.
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null);
  const locLayerRef = useRef<L.LayerGroup | null>(null);
  // id -> marker, so selection toggles a class instead of rebuilding markers.
  const markerById = useRef<Map<string, L.Marker>>(new Map());

  // Init once. center/zoom are intentionally not deps; we use setView below for updates.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { zoomControl: true, attributionControl: true }).setView(
      center,
      zoom,
    );
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    mapRef.current = map;

    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 46,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: (c) =>
        L.divIcon({
          className: "nv-cluster-leaflet",
          html: `<span class="nv-cluster">${c.getChildCount()}</span>`,
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        }),
    }).addTo(map);
    clusterRef.current = cluster;
    locLayerRef.current = L.layerGroup().addTo(map);

    // The map often mounts (via next/dynamic) before its flex/grid container has
    // its final width, so Leaflet loads tiles for the wrong size and leaves the
    // rest grey. Recompute on the next frame and whenever the container resizes.
    const raf = requestAnimationFrame(() => map.invalidateSize());
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(containerRef.current);
    const markersById = markerById.current;

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      clusterRef.current = null;
      locLayerRef.current = null;
      markersById.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync center/zoom without rebuilding the map. When fitting to markers, the
  // markers effect owns the viewport, so don't fight it here.
  useEffect(() => {
    if (fitToMarkers) return;
    mapRef.current?.setView(center, zoom);
  }, [center, zoom, fitToMarkers]);

  // When the map lives in a tab/panel that starts hidden, it initializes at
  // zero size and loads a single tile. Recompute once it becomes visible.
  useEffect(() => {
    if (!active) return;
    const id = requestAnimationFrame(() => mapRef.current?.invalidateSize());
    return () => cancelAnimationFrame(id);
  }, [active]);

  // Build place markers (and the optional current-location dot) only when the
  // marker set changes, not on every hover.
  useEffect(() => {
    const cluster = clusterRef.current;
    const locLayer = locLayerRef.current;
    if (!cluster || !locLayer) return;
    cluster.clearLayers();
    locLayer.clearLayers();
    markerById.current.clear();

    for (const m of markers) {
      // A labelled marker is a priced result (pill); an unlabelled one is a
      // single venue location (a dot, not a price tag).
      const safeLabel = m.label ? escapeHtmlText(m.label) : "";
      const icon = m.label
        ? L.divIcon({
            className: "nv-pin-leaflet",
            html: `<span class="nv-pin nv-pin--place"><span class="nv-pin-value">${safeLabel}</span></span>`,
            iconSize: [48, 44],
            iconAnchor: [24, 44],
          })
        : L.divIcon({
            className: "nv-pin-leaflet",
            html: `<span class="nv-venue-pin" role="img" aria-label="Event location"></span>`,
            iconSize: [44, 44],
            iconAnchor: [22, 44],
          });
      const accessibleLabel =
        m.accessibleLabel ?? (m.label ? `${m.label}, select` : "Event location");
      const marker = L.marker([m.lat, m.lng], {
        icon,
        keyboard: true,
        alt: accessibleLabel,
      });
      // Leaflet only applies Marker.options.alt to image icons. These markers
      // use DivIcon, so label the focusable element after every add instead.
      // MarkerCluster removes and re-adds markers as zoom/bounds change, making
      // the lifecycle listener necessary rather than a one-time DOM mutation.
      marker.on("add", () => {
        marker.getElement()?.setAttribute("aria-label", accessibleLabel);
      });
      if (onSelect) marker.on("click", () => onSelect(m.id));
      cluster.addLayer(marker);
      markerById.current.set(m.id, marker);
    }

    if (currentLocation) {
      const locIcon = L.divIcon({
        className: "nv-pin-leaflet",
        html: `<span class="nv-loc-dot" role="img" aria-label="Sample location"></span>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      L.marker(currentLocation, { icon: locIcon, interactive: false, keyboard: false }).addTo(
        locLayer,
      );
    }
  }, [markers, onSelect, currentLocation]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fitToMarkers || markers.length === 0) return;

    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
    if (currentLocation) bounds.extend(currentLocation);

    // A shorter result list can shrink the map. Fit to the new dimensions and
    // avoid overlapping zoom animations while the visitor is still typing.
    const fitResults = () => map.fitBounds(bounds, {
      padding: [48, 48],
      maxZoom: 14,
      animate: false,
    });
    map.invalidateSize();
    fitResults();
    map.on("resize", fitResults);
    return () => {
      map.off("resize", fitResults);
    };
  }, [markers, currentLocation, fitToMarkers]);

  // Selection toggles a class and raises the pin. A clustered (hidden) marker
  // has no element yet, so guard for null.
  useEffect(() => {
    for (const [id, marker] of markerById.current) {
      const selected = id === selectedId;
      marker.getElement()?.querySelector(".nv-pin")?.classList.toggle("nv-pin--selected", selected);
      marker.setZIndexOffset(selected ? 1000 : 0);
    }
  }, [selectedId, markers]);

  return (
    <div
      ref={containerRef}
      className="nv-map-canvas"
      role="region"
      aria-label="Interactive map. Use the map controls or focus a marker for details."
      tabIndex={0}
    />
  );
}
