import "@/styles/globals.css";

import { type Metadata, type Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";

import { Brand } from "@/components/Brand";
import { Footer } from "@/components/Footer";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { SITE_NAME, SITE_URL } from "@/lib/tools";

// Loaded from here rather than each package's own entry point, because the
// vinext dev server does not resolve font files referenced from inside
// node_modules.
const gabarito = localFont({
  src: "@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2",
  variable: "--font-gabarito",
  weight: "400 900",
});

const geistMono = localFont({
  src: "geist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e6eefb" },
    { media: "(prefers-color-scheme: dark)", color: "#060d1c" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${gabarito.variable} ${geistMono.variable}`}>
      <body className="flex min-h-svh flex-col">
        <header className="full-page:hidden page-width py-5">
          <Link href="/" className="inline-flex rounded-sm">
            <Brand />
          </Link>
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
        <Footer />
        <GoogleAnalytics gaId="G-KFF02K4RH6" />
      </body>
    </html>
  );
}
