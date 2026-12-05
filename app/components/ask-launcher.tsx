"use client";

import Image from "next/image";
import { useRef, useSyncExternalStore, type MouseEvent } from "react";
import { translate, type Locale } from "../content/translations";
import { AskChat } from "./ask-chat";

const KEY = "agrohaven-ask-launcher-dismissed";
const EVENT = "agrohaven:launcher";

// Dismissal lasts for the visit (sessionStorage), read without a hydration mismatch.
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}
const readDismissed = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

/** Fixed chat launcher, dismissible for the current visit. */
export function AskLauncher({ locale, waitlistUrl }: { locale: Locale; waitlistUrl: string }) {
  const t = (text: string) => translate(locale, text);
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => true);
  const dialog = useRef<HTMLDialogElement>(null);

  const close = () => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  };

  function openChat(event: MouseEvent<HTMLButtonElement>) {
    const panel = dialog.current;
    if (!panel || panel.open) return;

    const sign = event.currentTarget.getBoundingClientRect();
    panel.removeAttribute("data-entering");
    panel.showModal();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bounds = panel.getBoundingClientRect();
    panel.style.setProperty("--chat-start-x", `${sign.right - bounds.right}px`);
    panel.style.setProperty("--chat-start-y", `${sign.bottom - bounds.bottom}px`);
    panel.style.setProperty("--chat-start-scale-x", String(sign.width / bounds.width));
    panel.style.setProperty("--chat-start-scale-y", String(sign.height / bounds.height));
    panel.setAttribute("data-entering", "");
  }

  if (dismissed) return null;

  return (
    <>
      <aside className="ask-launcher" aria-label={t("Ask us more")}>
        <button
          type="button"
          className="ask-banner ask-banner--mini"
          aria-haspopup="dialog"
          aria-controls="agrohaven-chat"
          onClick={openChat}
        >
          <span className="ask-banner-art" aria-hidden="true">
            <Image
              className="ask-banner-img is-peek"
              src="/ask/banner-peek.webp"
              alt=""
              width={1600}
              height={533}
              sizes="(max-width: 333px) 200px, (max-width: 413px) 60vw, 248px"
            />
            <Image
              className="ask-banner-img is-wave"
              src="/ask/banner-wave.webp"
              alt=""
              width={1600}
              height={533}
              sizes="(max-width: 333px) 200px, (max-width: 413px) 60vw, 248px"
            />
          </span>
          <span className="ask-banner-sign">
            <span className="ask-banner-q">
              {t("Curious what you could grow indoors?")}
            </span>
            <span className="ask-launcher-label">{t("Ask us more")}</span>
          </span>
        </button>
        <button
          type="button"
          className="ask-launcher-close"
          aria-label={t("Close")}
          onClick={close}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </aside>
      <AskChat locale={locale} waitlistUrl={waitlistUrl} dialog={dialog} />
    </>
  );
}
