import Image from "next/image";
import { translate, type Locale } from "../content/translations";
import { LanguageSwitch } from "./language-switch";

const EMAIL = "agrohaven.rw@gmail.com";

const FOOTER_LINKS = [
  { title: "Explore", links: [
    ["Home", "#top"],
    ["Our story", "#our-story"],
    ["How it works", "#how-it-works"],
    ["App features", "#mobile-features"],
    ["Pricing", "#pricing"],
  ] },
  { title: "Company", links: [
    ["Testimonials", "#testimonials"],
    ["FAQs", "#faq"],
    ["Contact us", "#ask-us-more"],
  ] },
];

export function SceneFooter({ waitlistUrl, locale }: { waitlistUrl: string; locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  return (
    <footer className="scene-footer" id="site-footer" aria-label={t("Footer")}>
      <div className="footer-ledge" aria-hidden="true">
        <Image className="footer-haven" src="/footer/haven-asleep-on-ledge.webp" alt="" width={960} height={320} unoptimized />
      </div>

      <div className="footer-shell">
        <div className="footer-columns">
          <div className="footer-intro">
            <a className="footer-brand" href="#top" aria-label={t("AgroHaven home")}>
              <Image src="/mascot/leaf-mark.svg" alt="" width={32} height={32} unoptimized />
              <span>Agro<span>Haven</span></span>
            </a>
            <p>{t("Grow green, live clean")}.</p>
            <LanguageSwitch locale={locale} />
            <div className="footer-social">
              <a href="https://x.com/intent/post?url=https%3A%2F%2Fagrohaven.vercel.app%2F" aria-label={t("Share AgroHaven on X")}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2L12 14.7 5.7 22H2.6l7.9-9L3 2h6.4l4.4 6.8L18.9 2Zm-1.1 18h1.7L8.4 3.9H6.5L17.8 20Z" />
                </svg>
              </a>
              <a href="https://www.linkedin.com/company/agrohaven" aria-label={t("AgroHaven on LinkedIn")}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8 19H5V9h3v10ZM6.5 7.8a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 19h-3v-5.2c0-1.2-.4-2-1.5-2-1.2 0-1.8.8-1.8 2V19H9.8V9h2.8v1.4a3.5 3.5 0 0 1 3-1.6c2.1 0 3.4 1.3 3.4 3.8V19Z" />
                </svg>
              </a>
            </div>
          </div>

          {FOOTER_LINKS.map(({ title, links }) => (
            <nav className="footer-nav" aria-label={t(title)} key={title}>
              <h2>{t(title)}</h2>
              <ul>
                {links.map(([label, href]) => <li key={href}><a href={href}>{t(label)}</a></li>)}
              </ul>
            </nav>
          ))}

          <div className="footer-app">
            <h2>{t("Get the app")}</h2>
            <p>{t("Join the waitlist for early access on iOS and Android.")}</p>
            <a className="footer-waitlist" href={waitlistUrl}>
              <Image src="/footer/waitlist-qr.png" alt="" width={120} height={120} unoptimized />
              <span>{t("Join the waitlist")} <span aria-hidden="true">↗</span></span>
            </a>
          </div>
        </div>

        <div className="footer-row">
          <span>© 2026 <strong>AgroHaven.</strong> {t("All rights reserved.")}</span>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <a className="footer-top" href="#top">{t("Back to top")} <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
