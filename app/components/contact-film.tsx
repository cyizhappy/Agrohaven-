"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CONTACT_VIDEO, loadLandingMedia } from "./landing-media";
import { useSiteReady } from "./site-loading";
import { useReducedMotion } from "./theme";

export function ContactFilm() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const ready = useSiteReady();
  const [playback, setPlayback] = useState<"waiting" | "playing" | "failed">("waiting");

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced !== false || !ready) return;

    let active = true;
    let url: string | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setPlayback("waiting");
      void loadLandingMedia(CONTACT_VIDEO).then((blob) => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        video.src = url;
        return video.play();
      }).catch(() => {
        if (active) setPlayback("failed");
      });
    }, { threshold: 0.28 });
    observer.observe(video);
    return () => {
      active = false;
      observer.disconnect();
      video.pause();
      if (url) {
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(url);
      }
    };
  }, [ready, reduced]);

  return (
    <div
      className="contact-film"
      data-playing={reduced === false && playback === "playing"}
      data-poster={reduced !== false || playback === "failed"}
      aria-hidden="true"
    >
      <Image src="/hero/contact-farmer-poster.webp" alt="" fill unoptimized />
      <video
        ref={ref}
        width={960}
        height={540}
        muted
        playsInline
        preload="none"
        onPlaying={() => setPlayback("playing")}
        onError={() => setPlayback("failed")}
      />
    </div>
  );
}
