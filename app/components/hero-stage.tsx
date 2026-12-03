"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { HERO_CLIPS, loadLandingMedia } from "./landing-media";
import { useSiteReady } from "./site-loading";
import { useReducedMotion } from "./theme";

const LANDSCAPE = "/Distant%20paper-clay%20mountain%20terraces.png";
const MOONLIT_LANDSCAPE = "/hero/farm-moonlit.png";
// The entrance walks for 3.2s, then holds the loop's first frame for 0.7s.
const WALK_DURATION = 3200;

type Phase = "settled" | keyof typeof HERO_CLIPS;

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
  const [sources, setSources] = useState<{ entrance: string | null; grazing: string }>();
  const [startGrazing, setStartGrazing] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    const startSettled = document.documentElement.dataset.theme === "dark";
    const urls: string[] = [];

    // Use the bytes prepared before reveal so the walk never waits on the loop mid-scene.
    const entrance = startSettled ? Promise.resolve(null) : loadLandingMedia(HERO_CLIPS.entrance);
    void Promise.all([entrance, loadLandingMedia(HERO_CLIPS.grazing)]).then(([walk, grazing]) => {
      if (!active) return;
      const entranceUrl = walk ? URL.createObjectURL(walk) : null;
      const grazingUrl = URL.createObjectURL(grazing);
      if (entranceUrl) urls.push(entranceUrl);
      urls.push(grazingUrl);
      setSources({ entrance: entranceUrl, grazing: grazingUrl });
      if (!walk) setStartGrazing(true);
    }).catch(() => {});

    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className="hero-actors" data-phase={phase}>
      <ActorsPose />
      {sources?.entrance && phase !== "grazing" && (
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
  const ready = useSiteReady();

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

        {ready && reduced === false ? <AnimatedActors /> : (
          <div className="hero-actors" data-phase="settled"><ActorsPose /></div>
        )}
      </div>

      <LandscapeLayers foreground />
    </>
  );
}
