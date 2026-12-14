import Image from "next/image";
import havenWave from "../../public/mascot/wave.webp";
import towerPreview from "../../public/hero/agrohaven-tower-preview.webp";
import { FAQ_LIST } from "../content/faqs";
import { translate, type Locale } from "../content/translations";
import { AskForm, CONTACT_PHONE, CONTACT_PHONE_HREF } from "./ask-form";
import { ContactFilm } from "./contact-film";
import { TowerInteraction } from "./tower-interaction";

const HARDWARE_STEPS = [
  ["Measure the water", "A sensor inside the tower checks the tank level."],
  ["Send the reading", "The embedded controller passes the reading to the app."],
  ["Check from your phone", "See how much water is left and when to refill."],
];

const STORY_BENEFITS = ["No soil needed", "Pesticide-free", "Beginner friendly"];
const MISSION_FEATURES = [
  "Soilless Growing",
  "Water Efficient",
  "Smart Controls",
  "LED Lighting",
  "Eco-Friendly",
  "Year-Round",
];

export function StorySection({ locale, waitlistUrl }: { locale: Locale; waitlistUrl: string }) {
  const t = (text: string) => translate(locale, text);
  const waterSaved = new Intl.NumberFormat(locale, { style: "percent" }).format(0.9);

  return (
    <div className="support">
      <section className="support-section story-section" id="our-story" aria-labelledby="story-label story-title">
        <div className="story-intro">
          <p className="support-kicker" id="story-label">{t("Our story")}</p>
          <h2 id="story-title" className="support-title">AgroHaven</h2>
          <p className="story-tagline">{t("Grow green, live clean")}</p>
          <p className="story-description">{t("Fresh food, simplified and sustainable for you.")}</p>
          <dl className="story-figures">
            <div>
              <dt>{t("Water saved")}</dt>
              <dd>{waterSaved}</dd>
            </div>
            <div>
              <dt>{t("Homes")}</dt>
              <dd>55+</dd>
            </div>
            <div>
              <dt>{t("Communities")}</dt>
              <dd>50+</dd>
            </div>
          </dl>
          <a className="btn btn-primary story-cta" href={waitlistUrl}>{t("Get started")}</a>
          <ul className="story-benefits">
            {STORY_BENEFITS.map(benefit => <li key={benefit}>{t(benefit)}</li>)}
          </ul>
        </div>
        <div className="story-mission">
          <div className="story-mission-copy">
            <h3>{t("Our Mission")}</h3>
            <p className="story-values">{t("Quality · Sustainability · Innovation")}</p>
            <p>{t("Founded in 2025, AgroHaven helps anyone grow fresh food at home, whatever their space or experience.")}</p>
            <p>{t("Our vision is to make every home a haven for fresher food and more sustainable living.")}</p>
            <ul className="story-features">
              {MISSION_FEATURES.map(feature => <li key={feature}>{t(feature)}</li>)}
            </ul>
          </div>
          <figure className="story-haven">
            <Image src={havenWave} alt="" unoptimized />
            <figcaption>Haven</figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
}

export function TowerShowcase({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  return (
    <div className="support">
      <section className="support-section tower-showcase" aria-labelledby="tower-title">
        <header>
          <p className="support-kicker">{t("IoT hardware")}</p>
          <h2 id="tower-title" className="support-title">{t("Meet the AgroHaven tower.")}</h2>
          <p className="support-lede">{t("Grow in the tower’s planting cups. An embedded sensor checks how much water is left in the reservoir.")}</p>
        </header>
        <TowerInteraction locale={locale} />
        <div className="hardware-detail" id="hardware">
          <figure className="hardware-photo">
            <Image
              src="/hero/sensor-board-reference.webp"
              alt={t("AgroHaven sensor board")}
              width={62}
              height={47}
              unoptimized
            />
            <figcaption>{t("IoT hardware")}</figcaption>
          </figure>
          <ol className="hardware-flow">
            {HARDWARE_STEPS.map(([title, description]) => (
              <li key={title}>
                <h3>{t(title)}</h3>
                <p>{t(description)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

export function Walkthrough({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);

  return (
    <div className="support">
      <section className="support-section walkthrough" id="walkthrough" aria-labelledby="walkthrough-title">
        <div className="walkthrough-frame">
          <Image
            className="walkthrough-poster"
            src={towerPreview}
            alt=""
            unoptimized
          />
          <div className="walkthrough-copy">
            <p className="walkthrough-status">{t("Video coming soon")}</p>
            <h2 id="walkthrough-title" className="support-title">{t("The tower in action.")}</h2>
            <p>{t("See how the tower, sensors and app work together.")}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function SupportSections({ waitlistUrl, locale }: { waitlistUrl: string; locale: Locale }) {
  const t = (text: string) => translate(locale, text);

  return (
    <div className="support support-lower">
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
