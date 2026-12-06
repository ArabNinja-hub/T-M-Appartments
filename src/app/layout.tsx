import type { Metadata, Viewport } from "next";
import { getSiteUrl, SITE_METADATA } from "@/lib/env";
import { cormorant, manrope } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_METADATA.defaultTitle,
    template: SITE_METADATA.titleTemplate,
  },
  description: SITE_METADATA.description,
  applicationName: "T & M Apartments",
  formatDetection: { telephone: false, address: false, email: false },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1e2e26",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${manrope.variable} ${cormorant.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
