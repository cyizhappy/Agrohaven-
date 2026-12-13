"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { findChatReply } from "../content/chat-replies";
import { FAQS, type FaqReply } from "../content/faqs";
import { translate, type Locale } from "../content/translations";

const suggestions = [FAQS.crops.question, FAQS.app.question, FAQS.availability.question];

export function AskChat({ locale, waitlistUrl, dialog }: {
  locale: Locale;
  waitlistUrl: string;
  dialog: RefObject<HTMLDialogElement | null>;
}) {
  const t = (text: string) => translate(locale, text);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<{ question: string; reply: FaqReply }[]>([]);
  const history = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = history.current;
    if (!panel || !turns.length) return;
    if (panel.scrollHeight > panel.clientHeight) {
      panel.scrollTop = panel.scrollHeight;
    } else {
      panel.querySelector(".ask-chat-turn:last-child")?.scrollIntoView({ block: "nearest" });
    }
  }, [turns]);

  function ask(text: string) {
    const question = text.trim();
    if (!question) return;
    setTurns((previous) => [...previous, { question, reply: findChatReply(question, locale) }]);
    setDraft("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }

  return (
    <dialog ref={dialog} id="agrohaven-chat" className="ask-chat" aria-labelledby="agrohaven-chat-title">
      <Image
        className="ask-chat-mascot"
        src="/mascot/chat-sitter.webp"
        alt=""
        width={205}
        height={420}
        unoptimized
        loading="eager"
      />
      <div className="ask-chat-panel">
        <header className="ask-chat-header">
          <h2 id="agrohaven-chat-title">{t("AgroHaven grower")}</h2>
          <button type="button" className="ask-chat-close" aria-label={t("Close chat")} onClick={() => dialog.current?.close()}>
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div ref={history} className="ask-chat-history">
          <p className="ask-chat-bubble">
            <strong>{t("Curious what you could grow indoors?")}</strong>{" "}
            {t("Ask me about crops, the app, or the waitlist.")}
          </p>
          <div className="ask-chat-suggestions" role="group" aria-label={t("Suggested questions")}>
            {suggestions.map((question) => (
              <button key={question} type="button" onClick={() => ask(t(question))}>{t(question)}</button>
            ))}
          </div>
          <div className="ask-chat-log" role="log" aria-label={t("Conversation")}>
            {turns.map(({ question, reply }, index) => (
              <div className="ask-chat-turn" key={index}>
                <p className="ask-chat-bubble ask-chat-bubble--question">{question}</p>
                <p className="ask-chat-bubble">
                  <span className="sr-only">{t("AgroHaven grower")}. </span>
                  {t(reply.answer)}
                  {reply.link && (
                    <>
                      {" "}<a
                        href={reply.link.destination === "waitlist" ? waitlistUrl : "#ask-form"}
                        onClick={reply.link.destination === "contact" ? () => dialog.current?.close() : undefined}
                      >{t(reply.link.label)}</a>
                      {reply.link.suffix && ` ${t(reply.link.suffix)}`}
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>

        <footer className="ask-chat-footer">
          <form className="ask-chat-form" onSubmit={submit}>
            <input
              aria-label={t("Your question")}
              placeholder={t("Type a question…")}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={300}
              autoComplete="off"
            />
            <button className="btn btn-primary" type="submit" disabled={!draft.trim()}>{t("Send")}</button>
          </form>
          <a className="ask-chat-contact" href="#ask-form" onClick={() => dialog.current?.close()}>{t("Contact the team")}</a>
        </footer>
      </div>
    </dialog>
  );
}
