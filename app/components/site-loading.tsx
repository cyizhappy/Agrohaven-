"use client";

import Image from "next/image";
import { useEffect, useSyncExternalStore } from "react";
import { translate, type Locale } from "../content/translations";
import { CONTACT_VIDEO, GARDEN_VIDEO, loadLandingMedia } from "./landing-media";

const READY_EVENT = "agrohaven:ready";

function subscribe(onChange: () => void) {
  window.addEventListener(READY_EVENT, onChange);
  return () => window.removeEventListener(READY_EVENT, onChange);
}

function isReady() {
  return !document.documentElement.hasAttribute("data-site-loading");
}

export function useSiteReady() {
  return useSyncExternalStore(subscribe, isReady, () => false);
}

export function SiteLoading({ locale }: { locale: Locale }) {
  useEffect(() => {
    const content = document.getElementById("site-content");
    if (!content || isReady()) return;
    content.inert = true;

    function reveal() {
      if (content) content.inert = false;
      document.documentElement.removeAttribute("data-site-loading");
      window.dispatchEvent(new Event(READY_EVENT));
    }

    window.addEventListener(READY_EVENT, revealIfReady);
    function revealIfReady() {
      if (isReady() && content) content.inert = false;
    }

    const firstFrame = window.requestAnimationFrame(() => {
      const images = [...content.querySelectorAll("img")].map((image) => {
        if (image.loading !== "lazy") return image.decode();
        // Warm lazy images without changing attributes React expects during hydration.
        const preload = new window.Image();
        preload.sizes = image.sizes;
        preload.srcset = image.srcset;
        preload.src = image.src;
        return preload.decode();
      });
      const belowFoldMedia = [
        "/mascot/lean.webp", "/mascot/wave.webp", "/mascot/point.webp",
        "/ask/banner-peek.webp", "/ask/banner-wave.webp",
      ].map((src) => {
        const image = new window.Image();
        image.src = src;
        return image.decode();
      });
      const motion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches
        ? [GARDEN_VIDEO, CONTACT_VIDEO].map(loadLandingMedia)
        : [];

      void Promise.allSettled([...images, ...belowFoldMedia, ...motion, document.fonts.ready]).then(reveal);
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.removeEventListener(READY_EVENT, revealIfReady);
      content.inert = false;
    };
  }, []);

  return (
    <div className="site-loading" lang={locale} role="status" aria-label={translate(locale, "Loading AgroHaven")}>
      <div className="site-loading-content">
        <Image src="/mascot/leaf-mark.svg" alt="" width={54} height={54} unoptimized loading="eager" />
        <span>AgroHaven</span>
        <small>{translate(locale, "Loading the garden…")}</small>
      </div>
    </div>
  );
}
