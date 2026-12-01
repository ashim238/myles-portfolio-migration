"use client";

import { useEffect, useRef } from "react";

const src = "/projects/julius-website/review-map-transition.mp4";

// The first encounter plays this short, silent source clip once. Native controls
// always take precedence, including a reader pausing partway through.
export function TransitionFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let entered = false;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const off = () => { if (preference.matches || document.hidden) video.pause(); };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { video.pause(); return; }
      if (entered || document.hidden || preference.matches || entry.intersectionRatio < .55) return;
      entered = true;
      void video.play().catch(() => { /* Native controls are available if autoplay is blocked. */ });
    }, { threshold: [0,.55] });
    const markPlayed = () => { entered = true; };
    video.addEventListener("play", markPlayed);
    preference.addEventListener("change", off);
    document.addEventListener("visibilitychange", off);
    observer.observe(video);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", off);
      document.removeEventListener("visibilitychange", off);
      video.removeEventListener("play", markPlayed);
      video.pause();
    };
  }, []);
  return (
    <figure className="jw-original-film">
      <video ref={videoRef} muted playsInline controls preload="none" src={src} poster="/projects/julius-website/review-map-transition.webp" aria-label="The homepage moves from its partner strip to the North Carolina map and highlights Wake County" aria-describedby="jw-film-caption" />
      <figcaption id="jw-film-caption">An edited excerpt from the homepage transition into Wake County.</figcaption>
    </figure>
  );
}
