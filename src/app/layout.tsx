import type { Metadata } from "next";

import "../styles/globals.css";
import Providers from "@/components/providers";
import { getLocale } from "@/i18n/get-locale";
import { siteUrl } from "@/lib/site-url";
import { cn } from "cn";
import { Archivo, Noto_Sans_Myanmar } from "next/font/google";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });
const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  variable: "--font-myanmar",
  display: "swap",
});

const description =
  "A curated, bilingual directory of Tachileik's restaurants, cafes, shops, and services.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "TCL Guide | Find places in Tachileik",
  description,
  openGraph: {
    type: "website",
    siteName: "TCL Guide",
    title: "TCL Guide | Find places in Tachileik",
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
      className={cn("font-sans", archivo.variable, myanmar.variable)}
    >
      <body className="antialiased">
        <Providers locale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
