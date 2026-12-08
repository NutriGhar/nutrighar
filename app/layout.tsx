import type { Metadata } from "next";
import { Jost, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import { ContentProvider } from "@/context/ContentContext";
import { WishlistProvider } from "@/context/WishlistContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import MobileBottomNav from "@/components/MobileBottomNav";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Nutri Ghar — Pure Homemade Nutrition",
  description: "Naturally crafted Indian homemade foods, dry fruit laddus, stone-ground peanut butter, and clean protein blends made with love and purity.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${jost.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col font-body bg-light-surface text-light-on-surface antialiased">
        <ContentProvider>
          <CustomerAuthProvider>
            <WishlistProvider>
              <CartProvider>
                <Navbar />
                <main className="flex-1 pb-24 lg:pb-0">{children}</main>
                <Footer />
                <FloatingWhatsApp />
                <MobileBottomNav />
              </CartProvider>
            </WishlistProvider>
          </CustomerAuthProvider>
        </ContentProvider>
      </body>
    </html>
  );
}
