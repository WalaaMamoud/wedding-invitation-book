import type { Metadata, Viewport } from "next";
import { Amiri, Aref_Ruqaa, Tajawal, Great_Vibes, Cormorant_Garamond } from "next/font/google";
import { EVENT, SITE_URL } from "@/lib/event";
import "./globals.css";

const ruqaa = Aref_Ruqaa({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-ruqaa" });
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-amiri" });
const tajawal = Tajawal({ subsets: ["arabic"], weight: ["400", "500", "700"], variable: "--font-tajawal" });
const vibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-vibes" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-cormorant" });

const title = `دعوة زفاف ${EVENT.groom} & ${EVENT.bride}`;
const description = `${EVENT.tagline} · ${EVENT.dateArabic}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "ar_EG",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "بجعتين على بحيرة تحت قوس من الورد" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#e9dcc0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${amiri.variable} ${ruqaa.variable} ${tajawal.variable} ${vibes.variable} ${cormorant.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
