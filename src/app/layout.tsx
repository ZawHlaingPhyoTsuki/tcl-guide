import type { Metadata } from "next";
import localFont from "next/font/local";

import "../styles/globals.css";
import Providers from "@/components/providers";
import { getLocale } from "@/i18n/get-locale";
import { siteUrl } from "@/lib/site-url";
import { cn } from "cn";
import { Inter } from "next/font/google";

const outfitHeading = localFont({
  src: "../fonts/outfit-latin.woff2",
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const description =
  "A curated, bilingual directory of Tachileik's restaurants, cafes, bakeries, and street food.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "TCL Guide — Find food in Tachileik",
  description,
  openGraph: {
    type: "website",
    siteName: "TCL Guide",
    title: "TCL Guide — Find food in Tachileik",
    description,
    locale: "my_MM",
  },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html
      lang={locale === "my" ? "my" : "en"}
      suppressHydrationWarning
      className={cn("font-sans", inter.variable, outfitHeading.variable)}
    >
      <body className={cn("antialiased", "style-rhea")}>
        <Providers locale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
