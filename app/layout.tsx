import type { Metadata, Viewport } from "next";
import { Press_Start_2P, JetBrains_Mono, VT323 } from "next/font/google";
import "./globals.css";

const pressStart2P = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-body",
  display: "swap",
});

const vt323 = VT323({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-vt323",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0e17",
};

export const metadata: Metadata = {
  title: "PIXEL QUEST // 16-Bit AI Habit RPG",
  description:
    "Retro 16-bit Pixel RPG habit tracker where an AI Game Master verifies daily habit proofs and evolves your procedural pixel hero.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Pixel Quest",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${pressStart2P.variable} ${jetbrainsMono.variable} ${vt323.variable} dark`}
    >
      <body className="min-h-screen bg-[#0b0e17] text-[#e6edf7] font-sans antialiased selection:bg-[#facc15] selection:text-[#0b0e17]">
        {children}
      </body>
    </html>
  );
}
