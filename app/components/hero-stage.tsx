"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { GARDEN_VIDEO, loadLandingMedia } from "./landing-media";
import { useSiteReady } from "./site-loading";
import { useReducedMotion } from "./theme";

const LANDSCAPE = {
  day: "/hero/hero-landscape-light.webp",
  night: "/hero/hero-landscape-dark.webp",
};
// Pair the cropped artwork with its frame so they update together in the dev preview.
const LANDSCAPE_FRAME: CSSProperties = {
  position: "absolute",
  top: "var(--hero-art-top, 41.65%)",
  left: "var(--hero-art-left, 34%)",
  width: "55.3%",
  aspectRatio: "1900 / 397",
  isolation: "isolate",
};
const FOREGROUND = {
  day: "/Distant%20paper-clay%20mountain%20terraces.png",
  night: "/hero/farm-moonlit.png",
};
const GARDEN_POSE = "/hero/garden-watering-still.webp";
const GARDEN_POSTER = "/hero/garden-watering-poster.webp";
const FRAME_WIDTH = 780;
const FRAME_HEIGHT = 256;
// Start after the walk, with the farmer standing and the can upright.
const WATERING_LOOP_START = 61 / 24;
const WATERING_REPEATS = 5;

function LandscapeLayers({ foreground = false }: { foreground?: boolean }) {
  const artwork = foreground ? FOREGROUND : LANDSCAPE;
  const fetchPriority = foreground ? "auto" : "high";

  return (
    <div
      className={foreground ? "hero-foreground" : "hero-landscape-frame"}
      style={foreground ? undefined : LANDSCAPE_FRAME}
      aria-hidden="true"
    >
      <Image className="hero-landscape-day" src={artwork.day} alt="" fill unoptimized loading="eager" fetchPriority={fetchPriority} />
      <Image className="hero-landscape-night" src={artwork.night} alt="" fill unoptimized loading="eager" fetchPriority={fetchPriority} />
    </div>
  );
}

function GardenVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current?.getContext("2d");
    const atlas = document.createElement("canvas");
    atlas.width = FRAME_WIDTH * 2;
    atlas.height = FRAME_HEIGHT;
    const source = atlas.getContext("2d", { willReadFrequently: true });
    if (!video || !canvas || !source) return;

    const frame = canvas.createImageData(FRAME_WIDTH, FRAME_HEIGHT);
    let active = true;
    let inView = false;
    let url: string | undefined;
    let hasPainted = false;
    let lastTime = -1;
    let repeats = 0;
    let cancelFrame: (() => void) | undefined;

    function draw() {
      cancelFrame = undefined;
      if (!active || !video || !source || !canvas) return;
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        source.drawImage(video, 0, 0, atlas.width, atlas.height);
        const pixels = source.getImageData(0, 0, atlas.width, atlas.height).data;
        // The right half of each video frame is the grayscale alpha mask for the left half.
        const rowBytes = FRAME_WIDTH * 4;
        for (let row = 0; row < FRAME_HEIGHT; row++) {
          const colorStart = row * rowBytes * 2;
          const outputStart = row * rowBytes;
          for (let column = 0; column < rowBytes; column += 4) {
            const color = colorStart + column;
            const output = outputStart + column;
            frame.data[output] = pixels[color];
            frame.data[output + 1] = pixels[color + 1];
            frame.data[output + 2] = pixels[color + 2];
            frame.data[output + 3] = (pixels[color + rowBytes] - 3) * 255 / 250;
          }
        }
        canvas.putImageData(frame, 0, 0);
        if (!hasPainted) {
          hasPainted = true;
          setPainted(true);
        }
      }
      if (video.paused || video.ended) return;
      if (typeof video.requestVideoFrameCallback === "function") {
        const id = video.requestVideoFrameCallback(draw);
        cancelFrame = () => video.cancelVideoFrameCallback(id);
      } else {
        const id = requestAnimationFrame(draw);
        cancelFrame = () => cancelAnimationFrame(id);
      }
    }

    const updatePlayback = () => {
      if (inView && url && !video.ended) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    const onPlaying = () => {
      if (!cancelFrame) draw();
    };
    const onPause = () => {
      cancelFrame?.();
      cancelFrame = undefined;
    };
    const onEnded = () => {
      if (repeats >= WATERING_REPEATS) return;
      repeats += 1;
      video.currentTime = WATERING_LOOP_START;
      updatePlayback();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    });
    visibility.observe(canvas.canvas);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);

    void loadLandingMedia(GARDEN_VIDEO).then((blob) => {
      if (!active) return;
      url = URL.createObjectURL(blob);
      video.src = url;
      updatePlayback();
    }).catch(() => {});

    return () => {
      active = false;
      visibility.disconnect();
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
      cancelFrame?.();
      video.pause();
      if (url) {
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  return (
    <>
      {!painted && <Image src={GARDEN_POSTER} alt="" fill unoptimized loading="eager" />}
      <canvas ref={canvasRef} width={FRAME_WIDTH} height={FRAME_HEIGHT} aria-hidden="true" />
      <video ref={videoRef} muted playsInline preload="none" aria-hidden="true" />
    </>
  );
}

function IndoorGarden() {
  const play = useSiteReady();
  const reduced = useReducedMotion();
  return (
    <div className="hero-garden">
      {play && reduced === false
        ? <GardenVideo />
        : <Image src={GARDEN_POSE} alt="" fill unoptimized loading="eager" />}
    </div>
  );
}

export function HeroStage() {
  return (
    <>
      <div className="hero-sky" aria-hidden="true" />
      <div className="hero-stage" aria-hidden="true">
        <div className="hero-stars">
          <i /><i /><i /><i />
        </div>
        <div className="hero-moon">
          <Image src="/hero/ivory-moon.webp" alt="" fill unoptimized loading="eager" fetchPriority="high" />
        </div>
        <LandscapeLayers />
        <IndoorGarden />
      </div>

      <LandscapeLayers foreground />
    </>
  );
}
