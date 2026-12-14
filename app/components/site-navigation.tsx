"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { translate, type Locale } from "../content/translations";
import { LanguageSwitch } from "./language-switch";
import { ThemeToggle } from "./theme";

// Primary links show over the hero; the rest grow into the bar once the page scrolls.
const SECTIONS = [
  ["Home", "top", false],
  ["Our story", "our-story", false],
  ["How it works", "how-it-works", true],
  ["App features", "mobile-features", false],
  ["Video", "walkthrough", false],
  ["Pricing", "pricing", false],
  ["FAQs", "faq", false],
  ["Testimonials", "testimonials", false],
  ["Contact us", "ask-us-more", true],
] as const;

type SectionId = (typeof SECTIONS)[number][1];

export function SiteNavigation({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<SectionId>("top");
  const header = useRef<HTMLElement>(null);
  const links = useRef<HTMLElement>(null);

  // One rAF-throttled scroll pass drives the expanded bar, the progress line and the active section.
  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      const root = document.documentElement;
      const range = root.scrollHeight - root.clientHeight;
      header.current?.style.setProperty("--nav-progress", String(range > 0 ? Math.min(window.scrollY / range, 1) : 0));
      setScrolled(window.scrollY > 24);

      const line = window.innerHeight * 0.35;
      let current: SectionId = "top";
      for (const [, id] of SECTIONS) {
        const section = id === "top" ? null : document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= line) current = id;
      }
      if (window.scrollY + window.innerHeight >= root.scrollHeight - 2) current = "ask-us-more";
      setActive(current);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // Slide the highlight under the active link and keep it in view when the row scrolls sideways.
  // Links change width while the bar expands, so each one is observed.
  useEffect(() => {
    const nav = links.current;
    const link = nav?.querySelector<HTMLElement>(`a[href="#${active}"]`);
    if (!nav || !link) return;

    function place() {
      if (!nav || !link) return;
      nav.style.setProperty("--indicator-x", `${link.offsetLeft}px`);
      nav.style.setProperty("--indicator-w", `${link.offsetWidth}px`);
      nav.toggleAttribute("data-overflow", nav.scrollWidth > nav.clientWidth + 1);
    }

    function reveal(event?: TransitionEvent) {
      if (!nav || !link || (event && event.propertyName !== "max-width")) return;
      if (nav.scrollWidth > nav.clientWidth) {
        nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
      }
    }

    place();
    reveal();
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    for (const item of nav.querySelectorAll("a")) observer.observe(item);
    // Once the links finish unfolding the row is at full width, so centre the active one again.
    nav.addEventListener("transitionend", reveal);
    return () => {
      observer.disconnect();
      nav.removeEventListener("transitionend", reveal);
    };
  }, [active, locale, scrolled]);

  return (
    <header ref={header} className="site-nav" data-scrolled={scrolled || undefined}>
      <div className="nav-inner">
        <a className="brand" href="#top" aria-label={t("AgroHaven home")}>
          <Image src="/mascot/leaf-mark.svg" alt="" width={36} height={36} unoptimized loading="eager" />
          <span className="brand-name">AgroHaven</span>
        </a>

        <nav ref={links} className="site-nav-links" aria-label={t("Page")}>
          <span className="site-nav-indicator" aria-hidden="true" />
          {SECTIONS.map(([label, id, primary], index) => (
            <a
              href={`#${id}`}
              key={id}
              data-primary={primary || undefined}
              aria-current={active === id ? "location" : undefined}
              style={{ "--i": index } as CSSProperties}
            >
              {t(label)}
            </a>
          ))}
        </nav>

        <div className="site-nav-tools">
          <LanguageSwitch locale={locale} compact />
          <ThemeToggle locale={locale} />
        </div>
      </div>
      <span className="site-nav-progress" aria-hidden="true" />
    </header>
  );
}
