import type { Metadata } from "next";
import { Instrument_Sans, Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const inter = Instrument_Sans({ subsets: ["latin"], variable: "--font-inter" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sourcetocompute.com"),
  title: "S2C · Source to Compute — Digital transformation for the grid and the AI power campus",
  description:
    "S2C implements ADMS, DERMS, EMS and behind-the-meter power for AI data centers, and builds the GridEpoch AI suite — including GridTuning, which takes a feeder from manual to self-operating.",
  openGraph: {
    title: "S2C · Source to Compute",
    description:
      "ADMS, DERMS, EMS and behind-the-meter AI data center power — plus the GridEpoch AI suite and GridTuning, the path to the self-operating feeder.",
    url: "https://sourcetocompute.com",
    siteName: "S2C · Source to Compute",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "S2C · Source to Compute",
    description:
      "ADMS, DERMS, EMS and behind-the-meter AI data center power — plus the GridEpoch AI suite and GridTuning, the path to the self-operating feeder.",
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
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-EE4VYXNRC6"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-EE4VYXNRC6');
`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
(function () {
  try {
    if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return;
    if (sessionStorage.getItem("s2c_ping")) return;
    sessionStorage.setItem("s2c_ping", "1");
    fetch("https://ipapi.co/json/")
      .then(function (r) { return r.json(); })
      .then(function (g) {
        var loc = [g.city, g.region, g.country_name].filter(Boolean).join(", ") || "Unknown location";
        var dev = /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop";
        var ref = document.referrer ? " · via " + new URL(document.referrer).hostname : "";
        fetch("https://ntfy.sh/s2c-visits-f78d862f37fb", {
          method: "POST",
          headers: { Title: "S2C site visitor", Tags: "globe_with_meridians" },
          body: loc + " · " + dev + ref,
        });
      })
      .catch(function () {});
  } catch (e) {}
})();
`,
          }}
        />
      </body>
    </html>
  );
}
