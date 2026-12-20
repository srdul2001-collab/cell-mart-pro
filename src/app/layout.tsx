import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { CartProvider } from "@/components/CartProvider";

export const metadata: Metadata = {
  title: "Cell Mart Pro | Premium Mobile Store Sri Lanka",
  description:
    "Discover flagship smartphones, tablets, smart watches, and accessories at Cell Mart Pro. Islandwide delivery across Sri Lanka."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <CartProvider>{children}</CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
