import type { Metadata } from "next";
import { Inter, Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sourcetocompute.com"),
  title: "S2C · Source to Compute — Ruben V. Feliu | AI Data Center Power Infrastructure",
  description:
    "Integrated strategy, engineering, controls, cybersecurity, program delivery and operational readiness for next-generation AI infrastructure. From energy source to compute.",
  openGraph: {
    title: "S2C · Source to Compute",
    description:
      "AI data center power infrastructure advisory — from energy source to compute.",
    url: "https://sourcetocompute.com",
    siteName: "S2C · Source to Compute",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "S2C · Source to Compute",
    description:
      "AI data center power infrastructure advisory — from energy source to compute.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.variable} ${grotesk.variable} ${mono.variable} bg-ink-950 text-steel-100 font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
