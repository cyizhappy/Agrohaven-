import Image from "next/image";
import { LANGUAGE_NAMES, LOCALES, localePath, translate, type Locale } from "../content/translations";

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

export function LanguageSwitch({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  return (
    <details className="language-switch">
      <summary aria-label={`${translate(locale, "Language")} · ${LANGUAGE_NAMES[locale]}`}>
        <LanguageFlag locale={locale} />
        <span>{compact ? locale.toUpperCase() : LANGUAGE_NAMES[locale]}</span>
      </summary>
      <ul>
        {LOCALES.map(language => (
          <li key={language}>
            <a href={localePath(language)} hrefLang={language} lang={language} aria-current={locale === language ? "page" : undefined}>
              <LanguageFlag locale={language} />
              <span>{LANGUAGE_NAMES[language]}</span>
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
