import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AestheticCursor } from "@/components/AestheticCursor";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space" });

export const metadata: Metadata = {
  title: "Dibya Swarup Mohalik | Game Developer Portfolio",
  description:
    "Professional portfolio for Dibya Swarup Mohalik, AI-assisted game developer and creator of Rush Horizon.",
  icons: {
    icon: "/dsm-favicon.svg"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} ${space.variable}`}>
        <AestheticCursor />
        {children}
      </body>
    </html>
  );
}
