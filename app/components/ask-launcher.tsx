"use client";

import Image from "next/image";
import { useRef, type MouseEvent } from "react";
import { translate, type Locale } from "../content/translations";
import { AskChat } from "./ask-chat";

export function AskLauncher({ locale, waitlistUrl }: { locale: Locale; waitlistUrl: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  function openChat(event: MouseEvent<HTMLButtonElement>) {
    const panel = dialog.current;
    if (!panel || panel.open) return;

    const launcher = event.currentTarget.getBoundingClientRect();
    panel.removeAttribute("data-entering");
    panel.showModal();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bounds = panel.getBoundingClientRect();
    panel.style.setProperty("--chat-start-x", `${launcher.right - bounds.right}px`);
    panel.style.setProperty("--chat-start-y", `${launcher.bottom - bounds.bottom}px`);
    panel.style.setProperty("--chat-start-scale-x", String(launcher.width / bounds.width));
    panel.style.setProperty("--chat-start-scale-y", String(launcher.height / bounds.height));
    panel.setAttribute("data-entering", "");
  }

  return (
    <>
      <button
        type="button"
        className="ask-launcher"
        aria-label={translate(locale, "Chat with Haven")}
        aria-haspopup="dialog"
        aria-controls="agrohaven-chat"
        onClick={openChat}
      >
        <span className="ask-launcher-art" aria-hidden="true">
          <Image
            className="ask-launcher-rest"
            src="/ask/chat-peek.webp"
            alt=""
            width={240}
            height={200}
            loading="eager"
            unoptimized
          />
          <Image
            className="ask-launcher-wave"
            src="/ask/chat-wave.webp"
            alt=""
            width={240}
            height={200}
            loading="eager"
            unoptimized
          />
        </span>
      </button>
      <AskChat locale={locale} waitlistUrl={waitlistUrl} dialog={dialog} />
    </>
  );
}
