import type { Metadata, Viewport } from "next";
import { Figtree, Marcellus } from "next/font/google";
import { BagProvider } from "@/components/Bag";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LiftProvider } from "@/components/Lift";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin", "latin-ext"] });
const marcellus = Marcellus({ variable: "--font-marcellus", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Everything Jewelry", template: "%s | Everything Jewelry" },
  description: "Seven floors of jewelry, shoes, bags, watches, fragrance, eyewear and leather for women and men. Buy, pre-order, or import the piece you found.",
  // The catalogue still holds sample pieces and prices, so keep it out of search until launch.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#F3F7F9" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${marcellus.variable}`} data-scroll-behavior="smooth">
      <body>
        <LiftProvider>
          <BagProvider>
            <Header />
            <main>{children}</main>
            <Footer />
          </BagProvider>
        </LiftProvider>
      </body>
    </html>
  );
}
