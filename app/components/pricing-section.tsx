"use client";

import Image from "next/image";
import { useState } from "react";
import havenPlanning from "../../public/mascot/haven-plans-a-garden.webp";
import { translate, type Locale } from "../content/translations";

const BILLING_PERIODS = ["Monthly", "Yearly"] as const;
const DEMO_URL = "https://agrohaven.vercel.app/request-demo";

const PLANS = [
  {
    title: "Starter Kit",
    rates: { Monthly: "45,000", Yearly: "36,000" },
    description: "Ideal for first-time home growers",
    features: ["1 grow tower", "LED lighting", "Nutrient starter pack", "Mobile app access", "Email support"],
    action: "Get Started",
  },
  {
    title: "Home Garden",
    rates: { Monthly: "85,000", Yearly: "68,000" },
    description: "Perfect for families",
    features: ["Everything in Starter", "Multi-tower setup", "Advanced plant monitoring", "Priority support", "Seasonal planting guide"],
    action: "Choose Plan",
    popular: true,
  },
  {
    title: "Community & Institutional",
    rates: null,
    description: "Best for schools, farms & organisations",
    features: ["Everything in Home", "Bulk towers", "Training & onboarding", "Dedicated account manager", "Custom integrations"],
    action: "Contact Us",
  },
] as const;

export function PricingSection({ locale, waitlistUrl }: { locale: Locale; waitlistUrl: string }) {
  const t = (key: string) => translate(locale, key);
  const [billing, setBilling] = useState<(typeof BILLING_PERIODS)[number]>("Monthly");

  return (
    <div className="support">
      <section className="support-section pricing-section" id="pricing" aria-labelledby="pricing-title">
        <header className="pricing-header">
          <p className="support-kicker">{t("Pricing")}</p>
          <h2 className="support-title" id="pricing-title">{t("Plan your grow space.")}</h2>
          <fieldset className="pricing-billing" aria-label={t("Billing period")}>
            {BILLING_PERIODS.map(period => (
              <label key={period}>
                <input type="radio" name="billing-period" checked={billing === period} onChange={() => setBilling(period)} />
                <span>{t(period)}</span>
              </label>
            ))}
          </fieldset>
        </header>

        <div className="pricing-plans">
          {PLANS.map(plan => {
            const popular = "popular" in plan;
            return (
              <article className="pricing-plan" data-popular={popular || undefined} key={plan.title}>
                <div className="pricing-plan-intro">
                  <div className="pricing-plan-heading">
                    {popular && <span className="pricing-popular">{t("Most Popular")}</span>}
                    <h3>{t(plan.title)}</h3>
                  </div>
                  <p className="pricing-description">{t(plan.description)}</p>
                </div>
                <div className="pricing-plan-cost">
                  <div className="pricing-rate" aria-live="polite">
                    <strong>{plan.rates ? <><small>RWF</small>{plan.rates[billing]}</> : t("Custom")}</strong>
                    {plan.rates && <span>{t("/mo")}</span>}
                  </div>
                  {plan.rates && billing === "Yearly" && <p className="pricing-disclaimer">{t("Billed yearly · placeholder rate")}</p>}
                </div>
                <ul className="pricing-features">
                  {plan.features.map(feature => <li key={feature}>{t(feature)}</li>)}
                </ul>
                <a className="pricing-action" href={plan.rates ? waitlistUrl : DEMO_URL}>
                  {t(plan.action)} <span aria-hidden="true">→</span>
                </a>
              </article>
            );
          })}
          <div className="pricing-haven" aria-hidden="true">
            <Image src={havenPlanning} alt="" unoptimized />
          </div>
        </div>
      </section>
    </div>
  );
}
