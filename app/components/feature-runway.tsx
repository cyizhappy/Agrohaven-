"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { translate, type Locale } from "../content/translations";
import { translateFeature } from "../content/feature-translations";
import { FEATURES } from "./features-data";
import { GARDEN_SENSOR } from "./landing-media";
import { PhoneScreen } from "./phone-screen";

const N = FEATURES.length;
const OPENING_FEATURE = Math.max(0, FEATURES.findIndex((feature) => feature.title === "Water Tank"));
const K = 95; // spring stiffness
const C = 2 * Math.sqrt(K); // critically damped, no overshoot
const ACTIVE_SCALE = 1.06; // the active phone is slightly larger…
const SIDE_SCALE = 0.84; // …its neighbours a little smaller…
const SIDE_LIFT = 14; // …and set a little farther back
const FLOOR = 40; // open space below the phones (px), so they feel grounded

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const pad = (i: number) => String(i + 1).padStart(2, "0");

type Api = { go: (i: number) => void; step: (d: number) => void };

/**
 * App showcase, laid out like a product lookbook: phones on the left, an "In this feature" panel
 * on the right. One sharp, centred, slightly larger active phone with quieter previews that recede
 * and fade before the stage edges (a single phone on mobile). Any visible phone can be selected;
 * it glides to the centre and stays active until the visitor navigates again. Numbered pins on the
 * active screen link to the panel rows: hover a row to light its pin, tap a pin to find its row.
 *
 * Clicks, arrows, ticks, keys and swipes select previews while vertical scrolling remains with the page.
 */
export function FeatureRunway({ locale }: { locale: Locale }) {
  const t = (text: string, values?: Record<string, string | number>) => translate(locale, text, values);
  const featureText = (text: string) => translateFeature(locale, text);
  const [index, setIndex] = useState(OPENING_FEATURE);
  const [hot, setHot] = useState<{ i: number; n: number } | null>(null);

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const phones = useRef<(HTMLDivElement | null)[]>([]);
  const api = useRef<Api | null>(null);

  useEffect(() => {
    const stage = stageRef.current,
      root = rootRef.current;
    if (!stage || !root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cur = OPENING_FEATURE,
      target = OPENING_FEATURE,
      vel = 0,
      raf = 0,
      last = 0,
      shown = OPENING_FEATURE;
    let pw = 0,
      spacing = 0,
      single = false;
    let dragging = false;
    const blurCache = new Array<number>(N).fill(-1);

    /* ---------- layout: phone size and the gap between devices ---------- */
    const measure = () => {
      const r = stage.getBoundingClientRect();
      const phoneWidthRatio = 9 / 19.5;
      const maxHeight = clamp((r.width - 44) / (phoneWidthRatio * ACTIVE_SCALE), 300, 600);
      const ph = Math.round(
        clamp((r.height - FLOOR - 16) / ACTIVE_SCALE, 300, maxHeight),
      );
      stage.style.setProperty("--ph", `${ph}px`);
      pw = ph * phoneWidthRatio;
      single = r.width < 700;
      const gap = single ? 56 : clamp(r.width * 0.06, 72, 112);
      spacing = (pw * ACTIVE_SCALE) / 2 + gap + (pw * SIDE_SCALE) / 2;
      root.dataset.single = String(single);
    };

    /* ---------- placement ---------- */
    const render = () => {
      for (let a = 0; a < N; a++) {
        const el = phones.current[a];
        if (!el) continue;
        const k = a - cur,
          ak = Math.abs(k);
        const scale =
          ak <= 1
            ? ACTIVE_SCALE - (ACTIVE_SCALE - SIDE_SCALE) * ak
            : SIDE_SCALE - 0.07 * (ak - 1);
        // previews recede; the outermost fade out (the stage mask then fades them into the background)
        const opacity = single
          ? Math.max(0, 1 - ak * 1.3)
          : ak <= 1
            ? 1 - 0.3 * ak
            : Math.max(0, 0.7 - 0.35 * (ak - 1));
        const x =
          ak <= 1
            ? k * spacing
            : Math.sign(k) * (spacing + (ak - 1) * (spacing - 0.11 * pw));
        const lift = SIDE_LIFT * Math.min(ak, 1) + 6 * Math.max(0, ak - 1);
        // every phone stays flat and straight-on; only the centred one is in focus
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${(-lift).toFixed(1)}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(100 - Math.round(ak * 10));
        el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        el.style.pointerEvents = opacity < 0.2 ? "none" : "auto";
        // restrained depth blur; the active phone stays sharp
        const b = Math.round(Math.min(ak * 2, 4) * 2) / 2; // half-pixel steps: far fewer repaints while gliding
        if (b !== blurCache[a]) {
          blurCache[a] = b;
          el.style.filter = b > 0.05 ? `blur(${b}px)` : "";
        }
      }
    };

    /* ---------- motion ---------- */
    const settle = (isSettled: boolean) =>
      root.classList.toggle("is-settled", isSettled);
    const frame = (t: number) => {
      const dt = last ? Math.min(0.034, (t - last) / 1000) : 1 / 60;
      last = t;
      if (reduced.matches || dragging) {
        cur = dragging
          ? cur + (target - cur) * (1 - Math.exp(-dt / 0.016))
          : target;
        vel = 0;
      } else {
        const h = dt / 3;
        for (let i = 0; i < 3; i++) {
          vel += (-K * (cur - target) - C * vel) * h;
          cur += vel * h;
        }
      }
      const settled =
        !dragging &&
        Math.abs(cur - target) <= 0.0005 &&
        Math.abs(vel) <= 0.0005;
      if (settled) {
        cur = target;
        vel = 0;
      }
      render();
      // the closer look inside the active phone appears once it has landed in the centre
      const landed = settled || Math.abs(cur - Math.round(cur)) < 0.04;
      settle(landed);
      if (landed && wobbleFor === Math.round(cur)) wobble(wobbleFor);
      if (settled || document.hidden) {
        raf = 0;
        last = 0;
      } else raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    // a phone picked by the visitor rocks left, then right, and settles into focus
    let wobbleFor = -1;
    const wobble = (i: number) => {
      wobbleFor = -1;
      phones.current.forEach((p) =>
        p?.querySelector(".rw-device")?.classList.remove("is-wobble"),
      );
      const dev = phones.current[i]?.querySelector<HTMLElement>(".rw-device");
      if (!dev || reduced.matches) return;
      dev.classList.remove("is-wobble");
      void dev.offsetWidth;
      dev.classList.add("is-wobble");
    };
    const show = (i: number) => {
      if (i === shown) return;
      shown = i;
      setIndex(i);
    };

    /* ---------- navigation ---------- */
    const go = (i: number) => {
      i = clamp(i, 0, N - 1);
      wobbleFor = i;
      target = i;
      show(i);
      kick();
    };
    api.current = { go, step: (dir) => go(shown + dir) };

    /* ---------- scroll: mist at the showcase entrance ---------- */
    let sraf = 0;
    const onScrollFrame = () => {
      sraf = 0;
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight;
      // the hero floor hangs as mist over the showcase until the section reaches the top
      root.style.setProperty(
        "--mist",
        reduced.matches ? "0" : clamp(r.top / (vh * 0.85), 0, 1).toFixed(3),
      );
    };
    const onScroll = () => {
      if (!sraf) sraf = requestAnimationFrame(onScrollFrame);
    };

    /* ---------- drag / swipe ---------- */
    type Drag = {
      id: number;
      x: number;
      y: number;
      t: number;
      dx: number;
      on: boolean;
      v: { x: number; time: number }[];
    };
    let d: Drag | null = null;
    let suppressUntil = 0;
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      d = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        t: target,
        dx: 0,
        on: false,
        v: [{ x: e.clientX, time: e.timeStamp }],
      };
    };
    const move = (e: PointerEvent) => {
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x,
        dy = e.clientY - d.y;
      if (!d.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          d = null; // vertical: leave it to page scroll
          return;
        }
        if (Math.abs(dx) <= 8 || Math.abs(dx) <= 1.2 * Math.abs(dy)) return;
        d.on = dragging = true;
        root.classList.add("is-dragging");
        stage.setPointerCapture(e.pointerId);
      }
      d.dx = dx;
      d.v.push({ x: e.clientX, time: e.timeStamp });
      if (d.v.length > 6) d.v.shift();
      target = clamp(d.t - dx / spacing, -0.35, N - 0.65);
      kick();
    };
    const up = (e: PointerEvent) => {
      const g = d;
      d = null;
      if (!g || !g.on) return;
      dragging = false;
      root.classList.remove("is-dragging");
      suppressUntil = e.timeStamp + 60;
      const a = g.v[0],
        b = g.v[g.v.length - 1];
      const vx = b.time > a.time ? (b.x - a.x) / (b.time - a.time) : 0;
      const from = Math.round(g.t);
      const flicked = Math.abs(g.dx) > 30 || Math.abs(vx) > 0.3;
      // one feature per swipe on phones; a long drag on wide screens can travel up to two
      let i = single
        ? from
        : clamp(Math.round(target - (vx * 120) / spacing), from - 2, from + 2);
      if (i === from && flicked) i = from - Math.sign(g.dx);
      go(i);
    };
    const clickCapture = (e: MouseEvent) => {
      if (e.timeStamp < suppressUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        go(shown + (e.key === "ArrowRight" ? 1 : -1));
      }
    };
    // horizontal trackpad swipes step through features; vertical scrolling is left to the page
    let wacc = 0,
      wlock = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (e.timeStamp < wlock) return;
      wacc += e.deltaX;
      if (Math.abs(wacc) > 45) {
        go(shown + (wacc > 0 ? 1 : -1));
        wacc = 0;
        wlock = e.timeStamp + 520;
      }
    };

    const ro = new ResizeObserver(() => {
      measure();
      render();
    });
    const arrival = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.35) return;
      stage.dataset.revealed = "";
      arrival.disconnect();
    }, { threshold: 0.35 });
    measure();
    render();
    settle(true);
    onScrollFrame();
    ro.observe(stage);
    arrival.observe(stage);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    stage.addEventListener("click", clickCapture, true);
    stage.addEventListener("keydown", key);
    stage.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(sraf);
      ro.disconnect();
      arrival.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up);
      stage.removeEventListener("pointercancel", up);
      stage.removeEventListener("click", clickCapture, true);
      stage.removeEventListener("keydown", key);
      stage.removeEventListener("wheel", wheel);
      api.current = null;
    };
  }, []);

  const f = FEATURES[index];
  // the highlighted panel row / pin belongs to one feature; it clears itself when the feature changes
  const hotN = hot && hot.i === index ? hot.n : null;
  const [open, setOpen] = useState<{ i: number; n: number } | null>(null);
  const openN = open && open.i === index ? open.n : null;

  const ask = () => {
    window.dispatchEvent(
      new CustomEvent("agrohaven:ask", {
        detail: { subject: t("A question about {title} in the AgroHaven app", { title: featureText(f.title) }) },
      }),
    );
    document
      .getElementById("ask-us-more")
      ?.scrollIntoView({ behavior: "smooth" });
  };
  const pinClicked = (n: number) => {
    setHot({ i: index, n });
    document
      .getElementById(`rw-item-${index}-${n}`)
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  return (
    <div id="mobile-features" className="rw-track" tabIndex={-1}>
      <section
        ref={rootRef}
        className="rw"
        aria-labelledby="rw-title"
      >
        <div className="rw-mist" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>

        <div className="rw-grid">
          <div className="rw-left">
            <header className="rw-head">
              <p className="rw-kicker">{t("How it works")}</p>
              <h2 id="rw-title">{t("From tower to phone.")}</h2>
              <p className="rw-sub">
                {t("See what your aeroponic tower measures and what you can control from your phone.")}
              </p>
            </header>

            {/* the stage's edges fade into the background; previews never end in a hard line */}
            <div
              ref={stageRef}
              className="rw-stage"
              tabIndex={0}
              role="region"
              aria-roledescription={t("carousel")}
              aria-label={t("AgroHaven app features — use the arrow keys or swipe to change feature")}
            >
              {FEATURES.map((feat, a) => (
                <div
                  key={feat.title}
                  className={`rw-phone-wrap${a === index ? " is-active" : ""}`}
                  ref={(el) => void (phones.current[a] = el)}
                  style={{ opacity: a === OPENING_FEATURE ? 1 : 0 }}
                >
                  <span className="rw-contact" aria-hidden="true" />
                  <div className="rw-device" aria-hidden={a !== index}>
                    <span className="rw-btn rw-btn-1" />
                    <span className="rw-btn rw-btn-2" />
                    <span className="rw-btn rw-btn-3" />
                    <div className="rw-glass">
                      <PhoneScreen
                        locale={locale}
                        screen={feat.screen}
                        hot={a === index ? hotN : null}
                        onPin={a === index ? pinClicked : undefined}
                      />
                    </div>
                  </div>
                  {a !== index && (
                    <button
                      type="button"
                      className="rw-hit"
                      tabIndex={Math.abs(a - index) === 1 ? 0 : -1}
                      aria-label={t("Show {title}", { title: featureText(feat.title) })}
                      onClick={() => api.current?.go(a)}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="rw-summary" aria-live="polite" aria-atomic="true">
              <h3>{featureText(f.heading)}</h3>
              <p>{featureText(f.summary)}</p>
            </div>

            <div className="rw-controls">
              <button
                type="button"
                className="rw-icon rw-prev"
                aria-label={t("Previous feature")}
                disabled={index === 0}
                onClick={() => api.current?.step(-1)}
              >
                <svg
                  width="26"
                  height="14"
                  viewBox="0 0 26 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M25 7H1M7 1L1 7l6 6" />
                </svg>
              </button>
              <div className="rw-ticks">
                {FEATURES.map((feat, i) => (
                  <button
                    key={feat.title}
                    type="button"
                    className={`rw-tick${i < index ? " is-past" : ""}`}
                    aria-current={i === index}
                    aria-label={t("Feature {number}: {title}", { number: i + 1, title: featureText(feat.title) })}
                    onClick={() => api.current?.go(i)}
                  >
                    <span className="rw-tick-bar" />
                    <span className="rw-tick-label">
                      {pad(i)}
                      <span className="rw-tick-name">{"  " + featureText(feat.title)}</span>
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="rw-icon rw-next"
                aria-label={t("Next feature")}
                disabled={index === N - 1}
                onClick={() => api.current?.step(1)}
              >
                <svg
                  width="26"
                  height="14"
                  viewBox="0 0 26 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M1 7h24M19 1l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>

          {/* side panel: what's in this feature, linked to the numbered pins on the phone */}
          <aside
            className="rw-panel-stack"
            aria-label={`${t("In this feature")}: ${featureText(f.title)}`}
          >
            <Image
              className="rw-panel-mascot"
              src="/mascot/lean.webp"
              alt=""
              width={106}
              height={104}
              sizes="106px"
            />
            <div id="rw-feature-panel" className="rw-panel">
              <div className="rw-panel-head">
                <h3>{t("In this feature")}</h3>
                <span key={index} className="rw-label">
                  {t("{count} things", { count: f.sections.length })}
                </span>
              </div>
              <div key={index} className="rw-panel-body">
                {f.connection && (
                  <div className="rw-connection">
                    <div className="rw-connection-art" aria-hidden="true">
                      <Image src={`/mascot/connected-${f.connection.art}.webp`} alt="" width={66} height={74} unoptimized />
                      <span className="rw-connection-board">
                        <Image src={GARDEN_SENSOR} alt="" width={25} height={25} unoptimized />
                      </span>
                    </div>
                    <div>
                      <p className="rw-connection-label">{t("IoT hardware")}</p>
                      <h4>{featureText(f.connection.hardware)}</h4>
                      <p>{featureText(f.connection.explanation)}</p>
                    </div>
                  </div>
                )}
                <ul className="rw-items">
                  {f.sections.map(([title, text], n) => {
                    const target = f.screen.pins[n];
                    const kind = typeof target === "number" ? "row" : target;
                    return (
                      <li
                        key={title}
                        id={`rw-item-${index}-${n}`}
                        className={`rw-item${hotN === n ? " is-hot" : ""}${openN === n ? " is-open" : ""}`}
                        style={{ "--i": n + 1 } as React.CSSProperties}
                        onPointerEnter={(e) =>
                          e.pointerType === "mouse" && setHot({ i: index, n })
                        }
                        onPointerLeave={(e) =>
                          e.pointerType === "mouse" && setHot(null)
                        }
                      >
                        <span
                          className={`rw-thumb is-${kind}`}
                          style={{ "--tint": f.color } as React.CSSProperties}
                          aria-hidden="true"
                        >
                          <ThumbIcon kind={kind} />
                          <span className="rw-num">{n + 1}</span>
                        </span>
                        <span className="rw-info">
                          <span className="rw-type">
                            {featureText(f.title)} · {t("Point {number}", { number: n + 1 })}
                          </span>
                          <span className="rw-name">{featureText(title)}</span>
                          <span className="rw-desc">{featureText(text)}</span>
                        </span>
                        <button
                          type="button"
                          className="rw-add"
                          aria-expanded={openN === n}
                          aria-controls={`rw-more-${index}-${n}`}
                          aria-label={t(openN === n ? "Hide how to use {title}" : "Show how to use {title}", { title: featureText(title) })}
                          onClick={() => {
                            setOpen(openN === n ? null : { i: index, n });
                            setHot({ i: index, n });
                          }}
                        >
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.3"
                            strokeLinecap="round"
                            aria-hidden="true"
                          >
                            <path d="M12 4v16M4 12h16" />
                          </svg>
                        </button>
                        <p
                          className="rw-more"
                          id={`rw-more-${index}-${n}`}
                          hidden={openN !== n}
                        >
                          <b>{t("In the app:")}</b> {featureText(f.actions[n] ?? f.actions[0])}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="rw-bundle">
                <div className="rw-bundle-row">
                  <span className="rw-bundle-copy">
                    <span className="rw-bundle-title">
                      {t("Curious about {title}?", { title: featureText(f.title) })}
                    </span>
                    <span className="rw-bundle-note">
                      {t("Ask how it works with your tower and space.")}
                    </span>
                  </span>
                </div>
                <button type="button" className="rw-cta" onClick={ask}>
                  <span>{t("Ask about {title}", { title: featureText(f.title) })}</span>
                  <svg
                    width="22"
                    height="12"
                    viewBox="0 0 26 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M1 7h24M19 1l6 6-6 6" />
                  </svg>
                </button>
                <p className="rw-note">
                  {t("Screens show sample data. The app for iOS and Android is coming soon.")}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

// Small thumbnail glyphs for the panel rows: which part of the screen each point refers to.
function ThumbIcon({ kind }: { kind: string }) {
  const common = {
    width: 30,
    height: 30,
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
  };
  if (kind === "gauge")
    return (
      <svg {...common}>
        <path d="M7 22a10 10 0 1 1 18 0" />
        <path d="M16 16l5-5" />
      </svg>
    );
  if (kind === "chart")
    return (
      <svg {...common}>
        <path d="M7 25V18M13 25V14M19 25V11M25 25V7" />
      </svg>
    );
  if (kind === "tank")
    return (
      <svg {...common}>
        <path d="M16 5c4.5 5.4 7.5 9.4 7.5 13a7.5 7.5 0 0 1-15 0c0-3.6 3-7.6 7.5-13z" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect x="6" y="7" width="20" height="6" rx="2" />
      <rect x="6" y="17" width="20" height="6" rx="2" />
    </svg>
  );
}
