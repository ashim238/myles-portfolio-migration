"use client";

import { useEffect, useRef } from "react";

import { observeReaderMotion } from "./observe-reader-motion";

const src = "/projects/julius-website/review-map-transition.mp4";

// The first encounter plays this short, silent source clip once. Native controls
// always take precedence, including a reader pausing partway through.
export function TransitionFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let entered = false;
    let fullMotion = false;
    let inView = false;
    function playOnEntry() {
      if (!video || entered || !inView || !fullMotion || document.hidden) return;
      entered = true;
      void video.play().catch(() => { /* Native controls remain available. */ });
    }
    const onVisibilityChange = () => {
      if (document.hidden) video.pause();
      else playOnEntry();
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.55;
      if (!entry.isIntersecting) video.pause();
      else playOnEntry();
    }, { threshold: [0, 0.55] });
    const markPlayed = () => { entered = true; };
    video.addEventListener("play", markPlayed);
    const stopWatchingMotion = observeReaderMotion(video, allow => {
      fullMotion = allow;
      if (allow) playOnEntry();
      else video.pause();
    });
    document.addEventListener("visibilitychange", onVisibilityChange);
    observer.observe(video);
    return () => {
      observer.disconnect();
      stopWatchingMotion();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      video.removeEventListener("play", markPlayed);
      video.pause();
    };
  }, []);
  return (
    <figure className="jw-original-film">
      <video ref={videoRef} muted playsInline controls preload="metadata" src={src} poster="/projects/julius-website/review-map-transition.webp" aria-label="The homepage scrolls from five job titles under one federal code to a map and a card showing 530 skilled trades postings across five employers in Wake County" aria-describedby="jw-film-caption" />
      <figcaption id="jw-film-caption">November homepage recording · Partner names hidden</figcaption>
    </figure>
  );
}
