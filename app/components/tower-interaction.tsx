"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import towerPreview from "../../public/hero/agrohaven-tower-preview.webp";
import havenHarvest from "../../public/mascot/haven-sets-down-harvest.webp";
import { translate, type Locale } from "../content/translations";
import type { createTowerScene } from "./tower-scene";

export function TowerInteraction({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  const canvasHost = useRef<HTMLDivElement>(null);
  const viewer = useRef<ReturnType<typeof createTowerScene> | null>(null);
  const [modelState, setModelState] = useState<"loading" | "ready" | "unavailable">("loading");
  const phoneTimer = useRef<number | undefined>(undefined);
  const [zooming, setZooming] = useState(false);

  useEffect(() => {
    const host = canvasHost.current;
    if (!host) return;
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("./tower-scene").then(({ createTowerScene }) => {
        if (cancelled) return;
        viewer.current = createTowerScene(
          host,
          () => setModelState("ready"),
          () => setModelState("unavailable"),
        );
      }).catch(() => { if (!cancelled) setModelState("unavailable"); });
    }, { rootMargin: "260px" });
    observer.observe(host);
    return () => {
      cancelled = true;
      observer.disconnect();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, []);

  useEffect(() => () => window.clearTimeout(phoneTimer.current), []);

  function openPhone(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const features = document.getElementById("mobile-features");
    if (!features) return;
    event.preventDefault();
    if (phoneTimer.current !== undefined) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const showFeatures = () => {
      if (location.hash !== "#mobile-features") history.pushState(history.state, "", "#mobile-features");
      features.focus({ preventScroll: true });
      features.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
    };
    if (reduced) {
      showFeatures();
      return;
    }
    setZooming(true);
    phoneTimer.current = window.setTimeout(() => {
      showFeatures();
      phoneTimer.current = window.setTimeout(() => {
        setZooming(false);
        phoneTimer.current = undefined;
      }, 650);
    }, 440);
  }

  return (
    <div className="tower-scene">
      <div className="tower-model" data-model={modelState}>
        <div className="tower-model-stage">
          <Image
            className="tower-model-poster"
            src={towerPreview}
            alt={t("AgroHaven tower with leafy plants and a water reservoir")}
            fill
            sizes="(max-width: 760px) 54vw, 40vw"
            unoptimized
          />
          <div ref={canvasHost} className="tower-model-canvas" />
        </div>
        <div className="tower-model-toolbar">
          <p aria-live="polite">{modelState === "ready" ? t("Drag to rotate the tower.") : t("AgroHaven tower")}</p>
          <div className="tower-model-buttons" role="group" aria-label={t("Tower view controls")}>
            <button type="button" disabled={modelState !== "ready"} aria-label={t("Rotate tower left")} onClick={() => viewer.current?.turn(-Math.PI / 5)}>↶</button>
            <button type="button" disabled={modelState !== "ready"} aria-label={t("Rotate tower right")} onClick={() => viewer.current?.turn(Math.PI / 5)}>↷</button>
            <button type="button" disabled={modelState !== "ready"} aria-label={t("Zoom out on tower")} onClick={() => viewer.current?.changeZoom(-0.13)}>−</button>
            <button type="button" disabled={modelState !== "ready"} aria-label={t("Zoom in on tower")} onClick={() => viewer.current?.changeZoom(0.13)}>+</button>
          </div>
        </div>
      </div>
      <a
        className="tower-guide"
        href="#mobile-features"
        aria-labelledby="tower-phone-action"
        aria-describedby="tower-phone-description"
        onClick={openPhone}
        data-zooming={zooming ? "" : undefined}
      >
        <span className="tower-guide-frame" aria-hidden="true">
          <span className="tower-guide-image">
            <Image src={havenHarvest} alt="" unoptimized />
            <span className="tower-guide-ring" />
          </span>
        </span>
        <span className="tower-guide-copy">
          <strong>{t("Water updates")}</strong>
          <span className="tower-guide-description" id="tower-phone-description">
            {t("See your water level and when to refill in the app.")}
          </span>
          <span className="tower-guide-action" id="tower-phone-action">
            {t("Open Haven’s phone")}
            <span aria-hidden="true">↓</span>
          </span>
        </span>
      </a>
    </div>
  );
}
