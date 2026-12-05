export type FaqReply = {
  answer: string;
  link?: { label: string; destination: "waitlist" | "contact"; suffix?: string };
};

type Faq = FaqReply & { question: string };

export const FAQS = {
  about: {
    question: "What is AgroHaven?",
    answer: "AgroHaven is an indoor growing system for leafy greens and herbs. The companion app helps you check on your garden from your phone.",
  },
  crops: {
    question: "What can I grow indoors?",
    answer: "Start with leafy greens and herbs like lettuce, basil, or mint. If you have another crop in mind, tell us about it and we can talk through your space.",
  },
  app: {
    question: "What can I check in the app?",
    answer: "The app preview shows how you can track crop growth, check lighting and water, and see alerts when something needs attention.",
  },
  availability: {
    question: "Is the app available yet?",
    answer: "The AgroHaven app is coming to Google Play and the App Store.",
    link: { label: "Join the waitlist", destination: "waitlist", suffix: "for updates." },
  },
  community: {
    question: "Can I use AgroHaven at a school or community space?",
    answer: "Tell us where you want to grow and who will look after the garden. We can help you think through how it could fit into your space and routine.",
  },
  space: {
    question: "How can I get help choosing a place to grow?",
    answer: "Let us know what you want to grow, how much room you have, and where you have power.",
    link: { label: "Tell us about your space.", destination: "contact" },
  },
} satisfies Record<string, Faq>;

export const FAQ_LIST: Faq[] = Object.values(FAQS);
