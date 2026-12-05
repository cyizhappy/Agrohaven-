"use client";

import { useEffect, useState, type FormEvent } from "react";
import { translate, type Locale } from "../content/translations";

export const CONTACT_EMAIL = "agrohaven.rw@gmail.com";
export const CONTACT_PHONE = "+250 795 288 755";
export const CONTACT_PHONE_HREF = "tel:+250795288755";

const TOPICS = [
  { label: "Getting started", subject: "Getting started with AgroHaven" },
  { label: "The app", subject: "A question about the AgroHaven app" },
  {
    label: "Growing in my space",
    subject: "Growing with AgroHaven in my space",
  },
];
const MAX = 500;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

/**
 * Sends through AgroHaven's published contact channel: the message opens in the visitor's email
 * app, addressed to the team with the subject and details filled in.
 */
export function AskForm({ locale }: { locale: Locale }) {
  const t = (text: string, values?: Record<string, string>) => translate(locale, text, values);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  // "Ask about <feature>" on the runway prefills the subject
  useEffect(() => {
    const onAsk = (e: Event) => {
      const subject = (e as CustomEvent<{ subject?: string }>).detail?.subject;
      if (!subject) return;
      setSubject(subject);
      setSent(false);
      setErrors((er) => ({ ...er, subject: undefined }));
    };
    window.addEventListener("agrohaven:ask", onAsk);
    return () => window.removeEventListener("agrohaven:ask", onAsk);
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = t("Add your name.");
    if (!EMAIL_RE.test(email.trim())) next.email = t("Add a valid email address.");
    if (!subject.trim()) next.subject = t("Add a subject.");
    if (message.trim().length < 10)
      next.message = t("Write a slightly longer message.");
    setErrors(next);
    if (Object.keys(next).length) return;

    const body = `${message.trim()}\n\n— ${name.trim()} (${email.trim()})`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  if (sent) {
    return (
      <div className="ask-done" role="status">
        <p className="ask-done-title">{t("Your message is ready to send")}</p>
        <p>
          {t("Thanks {name}. Your email app should have opened with the message to AgroHaven filled in — press send there and the team will reply within 24 hours.", { name: name.trim() || t("there") })}
        </p>
        <p className="ask-small">
          {t("Nothing opened? Email")}{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> {t("or call")}{" "}
          <a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</a>.
        </p>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setSent(false)}
        >
          {t("Edit the message")}
        </button>
      </div>
    );
  }

  return (
    <form className="ask-form" onSubmit={submit} noValidate>
      <fieldset className="ask-topics">
        <legend>{t("What would you like to ask about?")}</legend>
        {TOPICS.map((topic) => (
          <button
            key={topic.label}
            type="button"
            className="chip"
            aria-pressed={subject === t(topic.subject)}
            onClick={() => {
              setSubject(t(topic.subject));
              setErrors((er) => ({ ...er, subject: undefined }));
            }}
          >
            {t(topic.label)}
          </button>
        ))}
      </fieldset>

      <div className="ask-row">
        <Field label={t("Name")} error={errors.name}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            placeholder={t("Your full name")}
          />
        </Field>
        <Field label={t("Email")} error={errors.email}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@email.com"
          />
        </Field>
      </div>
      <Field label={t("Subject")} error={errors.subject}>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={t("Pick a topic above or write your own")}
        />
      </Field>
      <Field
        label={t("Message")}
        error={errors.message}
        hint={`${message.length} / ${MAX}`}
      >
        <textarea
          rows={4}
          maxLength={MAX}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t("Tell us about your space, or what you'd like to know…")}
        />
      </Field>

      <div className="ask-actions">
        <button type="submit" className="btn btn-primary">
          {t("Send message")}
        </button>
        <p className="ask-small">
          {t("Opens your email app, addressed to {email}.", { email: CONTACT_EMAIL })}
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactElement;
}) {
  return (
    <label className={`field${error ? " has-error" : ""}`}>
      <span className="field-label">
        {label}
        {hint && <span className="field-hint">{hint}</span>}
      </span>
      {children}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}
