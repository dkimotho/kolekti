import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "Kolekti — Grow Your Wealth, Automatically",
  description:
    "Dollar-cost average into Gold, Bitcoin, and Ethereum from your MiniPay wallet.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0D3D2B",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-cream-200 text-forest-900 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
