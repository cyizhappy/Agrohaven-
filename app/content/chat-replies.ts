import { FAQ_LIST, FAQS, type FaqReply } from "./faqs";
import { translate, type Locale } from "./translations";

const topics = [
  { reply: FAQS.availability, phrases: [
    "app available", "app out", "app ready", "download", "install the app", "launch", "release", "waitlist", "google play", "app store", "available",
    "disponible", "telecharger", "sortie", "liste d attente",
    "yamaze kuboneka", "porogaramu iraboneka", "izaboneka ryari", "gushyira porogaramu", "urutonde rw abategereje",
  ] },
  { reply: FAQS.community, phrases: [
    "school", "classroom", "community", "ecole", "classe", "communautaire", "ishuri", "amashuri", "umuryango mugari",
  ] },
  { reply: FAQS.space, phrases: [
    "where to grow", "where can i grow", "where to put", "growing space", "choose a place", "how much room", "power outlet",
    "choisir un endroit", "ou cultiver", "place disponible", "prise electrique", "espace",
    "aho nahinga", "aho guhinga", "umwanya mfite", "amashanyarazi",
  ] },
  { reply: FAQS.crops, phrases: [
    "what can i grow", "what to grow", "what plants", "which plants", "which crops", "can i grow", "vegetables", "lettuce", "basil", "mint", "herbs", "crops",
    "quoi cultiver", "cultiver", "legumes", "laitue", "basilic", "menthe",
    "iki nahinga", "ibyo nahinga", "nahinga", "imboga", "ibihingwa", "letisi", "bazilike", "mente",
  ] },
  { reply: FAQS.app, phrases: [
    "app features", "what does the app do", "what can i track", "what can i check", "app", "phone", "monitor", "lighting", "water", "alerts", "sensors",
    "application", "telephone", "capteurs", "eclairage", "alertes", "niveau d eau",
    "porogaramu", "telefone", "amakuru ava ku byuma", "amatara", "amazi", "imenyesha",
  ] },
  { reply: FAQS.about, phrases: [
    "what is agrohaven", "about agrohaven", "how does agrohaven work", "how does it work", "how it works", "tell me about agrohaven", "aeroponics",
    "qu est ce qu agrohaven", "comment fonctionne", "parlez moi d agrohaven", "aeroponie",
    "agrohaven ni iki", "agrohaven ikora ite", "uko agrohaven ikora", "imikorere ya agrohaven",
  ] },
  { reply: { answer: "You can reach the AgroHaven team using the contact form.", link: { label: "Contact us", destination: "contact" } } as const, phrases: [
    "contact", "email", "phone number", "talk to someone", "human", "contacter", "appeler", "adresse e mail", "tubaze", "twandikire", "duhamagare", "imeyili",
  ] },
];

const fallback: FaqReply = {
  answer: "I don’t have an answer to that yet. Try a question about what you can grow, the app, or the waitlist.",
  link: { label: "Contact us", destination: "contact" },
};

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function findChatReply(question: string, locale: Locale): FaqReply {
  const normalized = normalize(question);
  const exact = FAQ_LIST.find((faq) => normalize(translate(locale, faq.question)) === normalized);
  if (exact) return exact;

  const input = ` ${normalized} `;
  let best = fallback;
  let bestScore = 0;

  for (const { reply, phrases } of topics) {
    const score = Math.max(0, ...phrases.filter((phrase) => input.includes(` ${phrase} `)).map((phrase) => phrase.split(" ").length));
    if (score > bestScore) {
      best = reply;
      bestScore = score;
    }
  }

  return best;
}
