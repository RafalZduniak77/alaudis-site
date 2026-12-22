"use client";

import { useEffect, useRef } from "react";
import { filmMarkPosition } from "@/lib/gallery/film-mark";

// Znak umieszczamy tuż za <video> w tej samej ramce. Lokalny film
// i plakat z /media/photo mają już logo w obrazie.
export default function FilmMark({ src, banner = false }: { src: string; banner?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const mark = ref.current;
    const video = mark?.previousElementSibling;
    if (!mark || !(video instanceof HTMLVideoElement)) return;

    const place = () => {
      if (!video.videoWidth || !video.videoHeight) return;
      const { right, top, width } = filmMarkPosition(
        video.clientWidth, video.clientHeight, video.videoWidth, video.videoHeight,
        getComputedStyle(video).objectFit === "contain", banner,
      );
      Object.assign(mark.style, { right: right + "px", top: top + "px", width: width + "px" });
    };
    const show = () => { place(); mark.style.visibility = "visible"; };
    const hide = () => { mark.style.visibility = "hidden"; };
    if ((!video.paused && video.readyState >= 2) || video.currentTime > 0) show();
    else hide();
    video.addEventListener("playing", show);
    video.addEventListener("seeked", show);
    video.addEventListener("emptied", hide);
    video.addEventListener("resize", place);
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(place);
    observer?.observe(video);
    return () => {
      observer?.disconnect();
      video.removeEventListener("playing", show);
      video.removeEventListener("seeked", show);
      video.removeEventListener("emptied", hide);
      video.removeEventListener("resize", place);
    };
  }, [src, banner]);

  if (!src.startsWith("/media/video/")) return null;
  return <span ref={ref} aria-hidden="true" className="pointer-events-none absolute z-[1] [@media(scripting:enabled)]:invisible"
    style={{ right: "3%", top: banner ? "22%" : "5%", width: "clamp(54px, 10%, 144px)", aspectRatio: "480/295",
      background: "url(/znak-wodny-alaudis.png) center / contain no-repeat" }} />;
}
