"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";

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

/** Fixed contact form shortcut, dismissible for the current visit. */
export function AskLauncher() {
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => true);

  const close = () => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  };

  if (dismissed) return null;

  return (
    <aside className="ask-launcher" aria-label="Ask us more">
      <a className="ask-banner ask-banner--mini" href="#ask-form">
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
            Curious what you could grow indoors?
          </span>
          <span className="ask-launcher-label">Ask us more</span>
        </span>
      </a>
      <button
        type="button"
        className="ask-launcher-close"
        aria-label="Close"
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
  );
}
