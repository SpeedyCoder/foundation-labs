import "@/styles/globals.css";

import { type Metadata } from "next";
import localFont from "next/font/local";

import { GoogleAnalytics } from "@/components/GoogleAnalytics";

// Loaded from here rather than `geist/font/sans`, because the vinext dev server
// does not resolve font files referenced from inside node_modules.
const geistSans = localFont({
  src: "geist/fonts/geist-sans/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Foundation Labs",
  description: "Online developer tooling",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>
        {children}
        <GoogleAnalytics gaId="G-KFF02K4RH6" />
      </body>
    </html>
  );
}
