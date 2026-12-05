import Image from "next/image";
import { translate, type Locale } from "../content/translations";

export function SceneFooter({ waitlistUrl, locale }: { waitlistUrl: string; locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  return (
    <footer className="scene-footer" aria-labelledby="footer-title">
      <div className="footer-callout">
        <h2 id="footer-title">{t("Grow something good.")}</h2>
        <a className="btn footer-waitlist" href={waitlistUrl}>{t("Join the waitlist")}</a>
      </div>

      <div className="footer-art" aria-hidden="true">
        <Image src="/footer/sleeping-farmer-day.webp" alt="" fill unoptimized />
        <Image className="footer-art-night" src="/footer/sleeping-farmer-night.webp" alt="" fill unoptimized />
      </div>

      <div className="footer-row">
        <a className="footer-brand" href="#top" aria-label={t("AgroHaven home")}>
          <Image src="/mascot/leaf-mark.svg" alt="" width={28} height={28} unoptimized />
          <span>AgroHaven</span>
        </a>
        <nav aria-label={t("Footer")}>
          <a href="#how-it-works">{t("How it works")}</a>
          <a href="#ask-us-more">{t("Ask us more")}</a>
        </nav>
        <a className="footer-top" href="#top">{t("Back to top")} <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  );
}
