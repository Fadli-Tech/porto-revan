import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Instrument_Serif,
  Geist_Mono,
} from "next/font/google";
import "./globals.css";
import { TransitionProvider } from "@/components/TransitionProvider";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Eka Revandi — Software Engineer",
  description:
    "Final-year Informatics Engineering student building production SaaS & custom web apps with Next.js, TypeScript, and PostgreSQL.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F5F5F4] text-[#141414] font-sans selection:bg-[#96F738] selection:text-[#141414]">
        <TransitionProvider>{children}</TransitionProvider>
      </body>
    </html>
  );
}
