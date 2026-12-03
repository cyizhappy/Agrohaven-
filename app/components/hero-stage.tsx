"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./theme";

const LANDSCAPE = "/Distant%20paper-clay%20mountain%20terraces.png";
const MOONLIT_LANDSCAPE = "/hero/farm-moonlit.png";
const CLIPS = {
  entrance: "/hero/farm-entrance-transparent.webp",
  grazing: "/hero/farm-grazing-transparent.webp",
};
// The entrance walks for 3.2s, then holds the loop's first frame for 0.7s.
const WALK_DURATION = 3200;

type Phase = "settled" | keyof typeof CLIPS;

function LandscapeLayers({ foreground = false }: { foreground?: boolean }) {
  return (
    <div className={foreground ? "hero-foreground" : "hero-terrain"} aria-hidden="true">
      <Image className="hero-landscape-day" src={LANDSCAPE} alt="" fill unoptimized loading="eager" fetchPriority="high" />
      <Image className="hero-landscape-night" src={MOONLIT_LANDSCAPE} alt="" fill unoptimized loading="eager" fetchPriority="high" />
    </div>
  );
}

function ActorsPose() {
  return <Image className="hero-actors-pose" src="/hero/farm-settled-transparent.webp" alt="" fill unoptimized loading="eager" />;
}

function AnimatedActors() {
  const [phase, setPhase] = useState<Phase>("settled");
  const [sources, setSources] = useState<{ entrance: string; grazing: string }>();
  const [startGrazing, setStartGrazing] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const request = new AbortController();
    const urls: string[] = [];
    async function fetchClip(path: string) {
      const response = await fetch(path, { signal: request.signal });
      if (!response.ok) throw new Error("Could not load the farm animation");
      return response.blob();
    }

    // Prepare both files before the walk so a slow loop download can't interrupt the handoff.
    void Promise.all([fetchClip(CLIPS.entrance), fetchClip(CLIPS.grazing)]).then(([entrance, grazing]) => {
      if (request.signal.aborted) return;
      const entranceUrl = URL.createObjectURL(entrance);
      const grazingUrl = URL.createObjectURL(grazing);
      urls.push(entranceUrl, grazingUrl);
      setSources({ entrance: entranceUrl, grazing: grazingUrl });
    }).catch(() => {});

    return () => {
      request.abort();
      urls.forEach((url) => URL.revokeObjectURL(url));
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className="hero-actors" data-phase={phase}>
      <ActorsPose />
      {sources && phase !== "grazing" && (
        <Image
          className="hero-actors-entrance"
          src={sources.entrance}
          alt=""
          fill
          unoptimized
          loading="eager"
          onLoad={() => {
            if (timer.current !== null) return;
            setPhase("entrance");
            timer.current = window.setTimeout(() => setStartGrazing(true), WALK_DURATION);
          }}
          onError={() => setStartGrazing(true)}
        />
      )}
      {sources && startGrazing && (
        <Image
          className="hero-actors-grazing"
          src={sources.grazing}
          alt=""
          fill
          unoptimized
          loading="eager"
          onLoad={() => setPhase("grazing")}
        />
      )}
    </div>
  );
}

/** The PNG, cows, and animation crop all use the 1672 × 941 artwork as their coordinate space. */
export function HeroStage() {
  const reduced = useReducedMotion();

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

        <div className="hero-cow hero-cow--grazing">
          <Image src="/hero/cow-hillside-grazing.webp" alt="" fill unoptimized loading="eager" />
        </div>
        <div className="hero-cow hero-cow--standing">
          <Image src="/hero/cow-hillside-standing.webp" alt="" fill unoptimized loading="eager" />
        </div>

        {reduced === false ? <AnimatedActors /> : (
          <div className="hero-actors" data-phase="settled"><ActorsPose /></div>
        )}
      </div>

      <LandscapeLayers foreground />
    </>
  );
}
