import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { RealtimeSync } from "@/components/common/RealtimeSync";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://motormap.in"),
  title: {
    default: "MotorMap — Find. List. Connect. | Vehicle Marketplace & Automotive Directory",
    template: "%s | MotorMap",
  },
  description:
    "Discover cars, bikes, scooters, electric vehicles, commercial vehicles, tractors, dealers, and automotive service businesses across all 38 districts of Tamil Nadu.",
  keywords: [
    "MotorMap",
    "motormap.in",
    "used cars Tamil Nadu",
    "bikes for sale Chennai",
    "Coimbatore vehicle marketplace",
    "commercial vehicles Tamil Nadu",
    "automotive business directory India",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "MotorMap",
    title: "MotorMap — Vehicle Marketplace & Automotive Business Directory",
    description: "Find. List. Connect. Buy and sell vehicles and discover automotive businesses across Tamil Nadu.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#172033] antialiased">
        <RealtimeSync />
        {children}
      </body>
    </html>
  );
}
