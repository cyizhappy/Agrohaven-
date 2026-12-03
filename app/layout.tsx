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
  title: "AgroHaven — Grow fresh food indoors",
  description:
    "Meet AgroHaven, an indoor growing system with an app that helps you care for what you grow.",
  icons: { icon: "/icon.svg" },
};

// Applied before first paint: saved choice, else the system setting. Same key the gallery reads.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={`${barlow.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
