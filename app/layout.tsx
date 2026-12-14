import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const barlow = localFont({
  src: [
    { path: "./fonts/barlow-condensed-regular.woff", weight: "400" },
    { path: "./fonts/barlow-condensed-medium.woff", weight: "500" },
    { path: "./fonts/barlow-condensed-semibold.woff", weight: "600" },
    { path: "./fonts/barlow-condensed-bold.woff", weight: "700" },
    { path: "./fonts/barlow-condensed-black.woff", weight: "900" },
  ],
  variable: "--font-barlow",
  display: "swap",
});
const montserrat = localFont({
  src: "./fonts/montserrat-latin.woff2",
  weight: "400 700",
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AgroHaven — Grow fresh food anywhere",
  description:
    "Meet AgroHaven, an indoor growing system with an app that helps you care for what you grow.",
  icons: { icon: { url: "/icon.svg?v=2", type: "image/svg+xml", sizes: "any" } },
};

// Apply the saved theme and show the loading screen before the first paint.
const bootstrap = `(function(){var root=document.documentElement;var locale=location.pathname.split("/")[1];if(locale==="fr"||locale==="rw")root.lang=locale;try{if(localStorage.getItem("theme")==="dark")root.dataset.theme="dark"}catch(e){}if(!/^\\/(?:fr|rw)?\\/?$/.test(location.pathname))return;root.dataset.siteLoading="true";setTimeout(function(){if(root.hasAttribute("data-site-loading")){root.removeAttribute("data-site-loading");window.dispatchEvent(new Event("agrohaven:ready"));}},25000)})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={`${barlow.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
