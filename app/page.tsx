import { CONTACT_EMAIL } from "./components/ask-form";
import { AskLauncher } from "./components/ask-launcher";
import { FeatureRunway } from "./components/feature-runway";
import { HeroStage } from "./components/hero-stage";
import { SupportSections } from "./components/support-sections";
import { ThemeToggle } from "./components/theme";

const WAITLIST_URL = "https://agrohaven.vercel.app/waitlist";

function Logo() {
  return (
    <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0f2a1a" />
      <path
        d="M16 26c.2-7 5.2-12.4 11-14.2-1.6 8.4-6.6 13.6-11 14.2z"
        fill="#3dbb5c"
      />
      <path
        d="M16 26C15.8 19 10.8 13.6 5 11.8 6.6 20.2 11.6 25.4 16 26z"
        fill="#2a9a47"
      />
      <path
        d="M16 26V13"
        stroke="#e8f7ec"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <header className="site-nav">
        <div className="nav-inner">
          <a className="brand" href="#top" aria-label="AgroHaven home">
            <Logo />
            <span>AgroHaven</span>
          </a>
          <nav aria-label="Page">
            <a href="#how-it-works">How it works</a>
            <a href="#ask-us-more">Ask us more</a>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero" id="farm-hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">
              <span>Grow fresh food</span>{" "}
              <span>indoors.</span>
            </h1>
            <p className="hero-lede">
              Grow leafy greens and herbs at home, <br />
              and check on your garden from your phone.
            </p>
            <div className="hero-stores" role="group" aria-label="AgroHaven mobile app">
              <a className="btn hero-store hero-store--play" href={WAITLIST_URL} aria-label="Join the AgroHaven waitlist for Google Play">
                <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true">
                  <path fill="#32bbf6" d="M3 3.2v17.6L12 12 3 3.2Z" />
                  <path fill="#32d67b" d="M3 3.2c0-.9 1-1.4 1.8-.9l12 6.7-4.8 3L3 3.2Z" />
                  <path fill="#ffcc39" d="m16.8 9 3.9 2.2c.6.4.6 1.2 0 1.6L16.8 15 12 12l4.8-3Z" />
                  <path fill="#fa5c56" d="m12 12 4.8 3-12 6.7c-.8.5-1.8 0-1.8-.9L12 12Z" />
                </svg>
                <span className="hero-store-text"><small>Coming to</small>Google Play</span>
              </a>
              <a className="btn hero-store" href={WAITLIST_URL} aria-label="Join the AgroHaven waitlist for the App Store">
                <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true">
                  <path d="M15.66 3.7c.6-.77 1.01-1.79.9-2.83-.88.04-1.98.61-2.61 1.37-.57.66-1.07 1.7-.93 2.69 1 .08 2.02-.5 2.64-1.23Z" />
                  <path d="M19.17 12.54c.02-2.15 1.77-3.2 1.85-3.24-1.01-1.5-2.58-1.7-3.13-1.72-1.32-.14-2.6.79-3.27.79-.69 0-1.74-.78-2.86-.75-1.44.03-2.79.85-3.52 2.15-1.53 2.64-.39 6.52 1.08 8.65.73 1.04 1.58 2.19 2.7 2.15 1.1-.04 1.51-.7 2.83-.7 1.3 0 1.68.7 2.84.67 1.17-.02 1.91-1.04 2.62-2.09.84-1.19 1.17-2.35 1.18-2.41-.03-.01-2.3-.88-2.32-3.5Z" transform="translate(-2 .4)" />
                </svg>
                <span className="hero-store-text"><small>Coming to the</small>App Store</span>
              </a>
            </div>
          </div>
          <HeroStage />
        </section>

        {/* 2. Feature runway: the hero floor carries into a mist that clears over the phones */}
        <FeatureRunway />

        <SupportSections waitlistUrl={WAITLIST_URL} />
      </main>

      <AskLauncher />

      <footer className="site-footer">
        <span>© 2026 AgroHaven · Grow green, live clean.</span>
        <a href={WAITLIST_URL}>Join the app waitlist</a>
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </footer>
    </>
  );
}
