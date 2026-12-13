import Image from "next/image";
import { LANGUAGE_NAMES, LOCALES, localePath, translate, type Locale } from "../content/translations";
import { AskLauncher } from "./ask-launcher";
import { FeatureRunway } from "./feature-runway";
import { HeroStage } from "./hero-stage";
import { SceneFooter } from "./scene-footer";
import { SiteLoading } from "./site-loading";
import { SupportSections } from "./support-sections";
import { ThemeToggle } from "./theme";

const WAITLIST_URL = "https://agrohaven.vercel.app/waitlist";
const LANGUAGE_FLAGS = { en: "gb", fr: "fr", rw: "rw" } satisfies Record<Locale, string>;

function LanguageFlag({ locale }: { locale: Locale }) {
  return (
    <Image
      className="language-flag"
      src={`/flags/${LANGUAGE_FLAGS[locale]}.svg`}
      alt=""
      width={locale === "en" ? 20 : 18}
      height={12}
      unoptimized
      loading="eager"
    />
  );
}

export function LandingPage({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  return (
    <>
      <SiteLoading locale={locale} />
      <div id="site-content" lang={locale}>
        <header className="site-nav">
          <div className="nav-inner">
            <a className="brand" href="#top" aria-label={t("AgroHaven home")}>
              <Image src="/mascot/leaf-mark.svg" alt="" width={36} height={36} unoptimized loading="eager" />
              <span>AgroHaven</span>
            </a>
            <nav aria-label={t("Page")}>
              <a href="#how-it-works">{t("How it works")}</a>
              <a href="#ask-us-more">{t("Ask us more")}</a>
              <details className="language-switch">
                <summary aria-label={`${t("Language")} · ${LANGUAGE_NAMES[locale]}`}>
                  <LanguageFlag locale={locale} />
                  <span>{locale.toUpperCase()}</span>
                </summary>
                <ul>
                  {LOCALES.map((language) => (
                    <li key={language}>
                      <a href={localePath(language)} hrefLang={language} lang={language} aria-current={locale === language ? "page" : undefined}>
                        <LanguageFlag locale={language} />
                        <span>{LANGUAGE_NAMES[language]}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
              <ThemeToggle locale={locale} />
            </nav>
          </div>
        </header>

        <main id="top">
          <section className="hero" id="farm-hero" aria-labelledby="hero-title">
            <div className="hero-copy">
              <h1 id="hero-title">
                <span>{t("Grow fresh food")}</span>{" "}
                <span>{t("indoors.")}</span>
              </h1>
              <p className="hero-lede">
                {t("Grow leafy greens and herbs at home,")} <br />
                {t("and get sensor updates on your phone.")}
              </p>
              <div className="hero-stores" role="group" aria-label={t("AgroHaven mobile app")}>
                <a className="btn hero-store hero-store--play" href={WAITLIST_URL} aria-label={t("Join the AgroHaven waitlist for Google Play")}>
                  <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true">
                    <path fill="#32bbf6" d="M3 3.2v17.6L12 12 3 3.2Z" />
                    <path fill="#32d67b" d="M3 3.2c0-.9 1-1.4 1.8-.9l12 6.7-4.8 3L3 3.2Z" />
                    <path fill="#ffcc39" d="m16.8 9 3.9 2.2c.6.4.6 1.2 0 1.6L16.8 15 12 12l4.8-3Z" />
                    <path fill="#fa5c56" d="m12 12 4.8 3-12 6.7c-.8.5-1.8 0-1.8-.9L12 12Z" />
                  </svg>
                  <span className="hero-store-text"><small>{t("Coming to")}</small>Google Play</span>
                </a>
                <a className="btn hero-store" href={WAITLIST_URL} aria-label={t("Join the AgroHaven waitlist for the App Store")}>
                  <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true">
                    <path d="M15.66 3.7c.6-.77 1.01-1.79.9-2.83-.88.04-1.98.61-2.61 1.37-.57.66-1.07 1.7-.93 2.69 1 .08 2.02-.5 2.64-1.23Z" />
                    <path d="M19.17 12.54c.02-2.15 1.77-3.2 1.85-3.24-1.01-1.5-2.58-1.7-3.13-1.72-1.32-.14-2.6.79-3.27.79-.69 0-1.74-.78-2.86-.75-1.44.03-2.79.85-3.52 2.15-1.53 2.64-.39 6.52 1.08 8.65.73 1.04 1.58 2.19 2.7 2.15 1.1-.04 1.51-.7 2.83-.7 1.3 0 1.68.7 2.84.67 1.17-.02 1.91-1.04 2.62-2.09.84-1.19 1.17-2.35 1.18-2.41-.03-.01-2.3-.88-2.32-3.5Z" transform="translate(-2 .4)" />
                  </svg>
                  <span className="hero-store-text"><small>{t("Coming to the")}</small>App Store</span>
                </a>
              </div>
            </div>
            <HeroStage />
          </section>

          {/* 2. Feature runway: the hero floor carries into a mist that clears over the phones */}
          <FeatureRunway locale={locale} />

          <SupportSections waitlistUrl={WAITLIST_URL} locale={locale} />
        </main>

        <AskLauncher locale={locale} waitlistUrl={WAITLIST_URL} />

        <SceneFooter waitlistUrl={WAITLIST_URL} locale={locale} />
      </div>
    </>
  );
}
