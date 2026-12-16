import type { Metadata } from "next";
import { Fraunces, Work_Sans } from "next/font/google";
import "./globals.css";
import MotionProvider from "@/components/ui/MotionProvider";
import { ToastProvider } from "@/components/ui/ToastContext";
import ToastContainer from "@/components/ui/ToastContainer";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "900"],
});

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-work-sans",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Resinelle Studio — Artisanal Resin & Botanical Luxury",
  description:
    "Hand-crafted resin art featuring real preserved botanicals, 24K gold leaf, and geode crystals. Bespoke trays, coasters, clocks & more. Ships across Pakistan.",
  keywords: [
    "resin art Pakistan",
    "botanical resin tray",
    "custom resin gift",
    "epoxy resin coasters",
    "geode wall clock",
    "luxury home decor Pakistan",
    "personalized resin",
    "resinelle studio",
  ],
  openGraph: {
    title: "Resinelle Studio — Artisanal Resin & Botanical Luxury",
    description:
      "Bespoke hand-poured resin art with real botanicals, gold leaf & crystals. Made with love in Pakistan.",
    type: "website",
    locale: "en_PK",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${fraunces.variable} ${workSans.variable}`}>
      <body className="antialiased bg-[#fdfaf6]">
        <MotionProvider>
          <ToastProvider>
            {children}
            <ToastContainer />
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
