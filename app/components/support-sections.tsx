import Image from "next/image";
import { FAQ_LIST } from "../content/faqs";
import { translate, type Locale } from "../content/translations";
import { AskForm, CONTACT_PHONE, CONTACT_PHONE_HREF } from "./ask-form";
import { ContactFilm } from "./contact-film";

export function SupportSections({ waitlistUrl, locale }: { waitlistUrl: string; locale: Locale }) {
  const t = (text: string) => translate(locale, text);

  return (
    <div className="support">
      <section className="support-section faq" id="faq" aria-labelledby="faq-title">
        <div className="faq-intro">
          <p className="support-kicker">{t("Growing with AgroHaven")}</p>
          <h2 id="faq-title" className="support-title">{t("Frequently asked")}<br /> {t("questions.")}</h2>
          <p className="support-lede">{t("What you can grow, how the app helps, and where to start.")}</p>
          <div className="faq-art" aria-hidden="true">
            <Image
              src="/mascot/faq-grower.webp"
              alt=""
              width={880}
              height={919}
              unoptimized
            />
          </div>
        </div>
        <div className="faq-list">
          {FAQ_LIST.map(({ question, answer, link }, index) => (
            <details key={question} name="agrohaven-faq" open={index === 0}>
              <summary>{t(question)}<span className="faq-icon" aria-hidden="true" /></summary>
              <p>
                {t(answer)}
                {link && <> <a href={link.destination === "waitlist" ? waitlistUrl : "#ask-form"}>{t(link.label)}</a>{link.suffix && ` ${t(link.suffix)}`}</>}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="support-section testimonials" id="testimonials" aria-labelledby="testimonials-title">
        <div>
          <p className="support-kicker">{t("From our growers")}</p>
          <h2 id="testimonials-title" className="support-title">{t("Testimonials.")}</h2>
        </div>
        <div className="testimonials-invite">
          <div className="testimonials-copy">
            <h3>{t("Tell us what you grew")}</h3>
            <p>{t("Have you tried AgroHaven? Share what you planted, where you grew it, and what you learned.")}</p>
          </div>
          <a className="support-link" href="#ask-form">{t("Share your story")} <span aria-hidden="true">→</span></a>
          <Image
            className="testimonials-mascot"
            src="/mascot/testimonials-lean.webp"
            alt=""
            width={448}
            height={603}
            unoptimized
          />
        </div>
      </section>

      <section className="support-section contact" id="ask-us-more" aria-labelledby="contact-title">
        <div className="contact-intro">
          <p className="support-kicker">{t("Contact us")}</p>
          <h2 id="contact-title" className="support-title">{t("Let’s talk growing.")}</h2>
          <p className="support-lede">{t("Tell us what you’d like to grow at home, at school, or in a community space.")}</p>
          <p className="ask-small">{t("Prefer to talk?")} <a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</a></p>
          <ContactFilm />
        </div>
        <div className="contact-form" id="ask-form" tabIndex={-1}>
          <AskForm locale={locale} />
        </div>
      </section>
    </div>
  );
}
