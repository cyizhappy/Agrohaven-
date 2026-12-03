"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./theme";

export function ContactFilm() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [playback, setPlayback] = useState<"waiting" | "playing" | "failed">("waiting");

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced !== false) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void video.play().catch(() => {
        if (video.isConnected) setPlayback("failed");
      });
    }, { threshold: 0.28 });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [reduced]);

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
        src="/hero/contact-farmer-entrance.webm"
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
