"use client";

import { useEffect, useState, type FormEvent } from "react";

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
export function AskForm() {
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
    if (!name.trim()) next.name = "Add your name.";
    if (!EMAIL_RE.test(email.trim())) next.email = "Add a valid email address.";
    if (!subject.trim()) next.subject = "Add a subject.";
    if (message.trim().length < 10)
      next.message = "Write a slightly longer message.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const body = `${message.trim()}\n\n— ${name.trim()} (${email.trim()})`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  if (sent) {
    return (
      <div className="ask-done" role="status">
        <p className="ask-done-title">Your message is ready to send</p>
        <p>
          Thanks {name.trim() || "there"}. Your email app should have opened
          with the message to AgroHaven filled in — press send there and the
          team will reply within 24 hours.
        </p>
        <p className="ask-small">
          Nothing opened? Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or call{" "}
          <a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</a>.
        </p>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setSent(false)}
        >
          Edit the message
        </button>
      </div>
    );
  }

  return (
    <form className="ask-form" onSubmit={submit} noValidate>
      <fieldset className="ask-topics">
        <legend>What would you like to ask about?</legend>
        {TOPICS.map((t) => (
          <button
            key={t.label}
            type="button"
            className="chip"
            aria-pressed={subject === t.subject}
            onClick={() => {
              setSubject(t.subject);
              setErrors((er) => ({ ...er, subject: undefined }));
            }}
          >
            {t.label}
          </button>
        ))}
      </fieldset>

      <div className="ask-row">
        <Field label="Name" error={errors.name}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            placeholder="Your full name"
          />
        </Field>
        <Field label="Email" error={errors.email}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@email.com"
          />
        </Field>
      </div>
      <Field label="Subject" error={errors.subject}>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Pick a topic above or write your own"
        />
      </Field>
      <Field
        label="Message"
        error={errors.message}
        hint={`${message.length} / ${MAX}`}
      >
        <textarea
          rows={4}
          maxLength={MAX}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your space, or what you'd like to know…"
        />
      </Field>

      <div className="ask-actions">
        <button type="submit" className="btn btn-primary">
          Send message
        </button>
        <p className="ask-small">
          Opens your email app, addressed to {CONTACT_EMAIL}.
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
