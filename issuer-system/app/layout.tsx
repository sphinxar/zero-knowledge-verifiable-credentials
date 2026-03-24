import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Digital Credential Issuer — Prove Facts Without Revealing Secrets",
  description:
    "Get a tamper-proof digital credential you can use to prove facts about yourself — like your age — without revealing any personal details. Powered by zero-knowledge cryptography.",
  keywords: ["zero-knowledge", "verifiable credentials", "EdDSA", "Noir", "BabyJubJub", "ZK proofs", "privacy", "digital identity"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <div className="bg-mesh" />
        <div style={{ position: "relative", zIndex: 1 }}>
          {children}
        </div>
      </body>
    </html>
  );
}
