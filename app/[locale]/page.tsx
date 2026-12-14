import { notFound } from "next/navigation";
import { LandingPage } from "../components/landing-page";
import { LOCALES, isTranslatedLocale, translate } from "../content/translations";

export function generateStaticParams() {
  return LOCALES.filter(isTranslatedLocale).map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isTranslatedLocale(locale)) notFound();
  return {
    title: translate(locale, "AgroHaven — Grow fresh food anywhere"),
    description: translate(locale, "Meet AgroHaven, an indoor growing system with an app that helps you care for what you grow."),
  };
}

export default async function TranslatedPage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isTranslatedLocale(locale)) notFound();
  return <LandingPage locale={locale} />;
}
