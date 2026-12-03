import Image from "next/image";
import { AskForm, CONTACT_PHONE, CONTACT_PHONE_HREF } from "./ask-form";
import { ContactFilm } from "./contact-film";

export function SupportSections({ waitlistUrl }: { waitlistUrl: string }) {
  const questions = [
    {
      question: "What is AgroHaven?",
      answer: "AgroHaven is an indoor growing system for leafy greens and herbs. The companion app helps you check on your garden from your phone.",
    },
    {
      question: "What can I grow indoors?",
      answer: "Start with leafy greens and herbs like lettuce, basil, or mint. If you have another crop in mind, tell us about it and we can talk through your space.",
    },
    {
      question: "What can I check in the app?",
      answer: "The app preview shows how you can track crop growth, check lighting and water, and see alerts when something needs attention.",
    },
    {
      question: "Is the app available yet?",
      answer: <>The AgroHaven app is coming to Google Play and the App Store. <a href={waitlistUrl}>Join the waitlist</a> for updates.</>,
    },
    {
      question: "Can I use AgroHaven at a school or community space?",
      answer: "Tell us where you want to grow and who will look after the garden. We can help you think through how it could fit into your space and routine.",
    },
    {
      question: "How can I get help choosing a place to grow?",
      answer: <>Let us know what you want to grow, how much room you have, and where you have power. <a href="#ask-form">Tell us about your space.</a></>,
    },
  ];

  return (
    <div className="support">
      <section className="support-section faq" id="faq" aria-labelledby="faq-title">
        <div className="faq-intro">
          <p className="support-kicker">Growing with AgroHaven</p>
          <h2 id="faq-title" className="support-title">Frequently asked<br /> questions.</h2>
          <p className="support-lede">What you can grow, how the app helps, and where to start.</p>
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
          {questions.map(({ question, answer }, index) => (
            <details key={question} name="agrohaven-faq" open={index === 0}>
              <summary>{question}<span className="faq-icon" aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="support-section testimonials" id="testimonials" aria-labelledby="testimonials-title">
        <div>
          <p className="support-kicker">From our growers</p>
          <h2 id="testimonials-title" className="support-title">Testimonials.</h2>
        </div>
        <div className="testimonials-invite">
          <h3>Tell us what you grew</h3>
          <p>Have you tried AgroHaven? Share what you planted, where you grew it, and what you learned.</p>
          <a className="support-link" href="#ask-form">Share your story <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="support-section contact" id="ask-us-more" aria-labelledby="contact-title">
        <div className="contact-intro">
          <p className="support-kicker">Contact us</p>
          <h2 id="contact-title" className="support-title">Let’s talk growing.</h2>
          <p className="support-lede">Tell us what you’d like to grow at home, at school, or in a community space.</p>
          <p className="ask-small">Prefer to talk? <a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</a></p>
          <ContactFilm />
        </div>
        <div className="contact-form" id="ask-form">
          <AskForm />
        </div>
      </section>
    </div>
  );
}
