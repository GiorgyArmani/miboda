import type { Metadata } from "next";
import { EB_Garamond, Libre_Caslon_Text } from "next/font/google";
import "./globals.css";

const garamond = EB_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const caslon = Libre_Caslon_Text({
  variable: "--font-body",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Jorge & Maria — 7 de julio de 2027",
  description:
    "Nos casamos. Acompáñanos el 7 de julio de 2027 en Buenos Aires.",
  openGraph: {
    title: "Jorge & Maria — Boda 2027",
    description:
      "Nos casamos. Acompáñanos el 7 de julio de 2027 en Buenos Aires.",
    type: "website",
    locale: "es_AR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${garamond.variable} ${caslon.variable} antialiased`}
    >
      <body className="min-h-screen bg-surface text-on-surface font-body">
        {children}
      </body>
    </html>
  );
}
