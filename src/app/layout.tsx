import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";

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
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
