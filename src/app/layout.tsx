import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CivisGuard | AI-Powered Privacy Intelligence Platform",
  description: "Understand your digital footprint. CivisGuard analyzes permissions, policies, and metadata signals to reveal privacy risks — without exposing your data.",
  openGraph: {
    title: "CivisGuard | AI-Powered Privacy Intelligence Platform",
    description: "Understand your digital footprint. CivisGuard analyzes permissions, policies, and metadata signals to reveal privacy risks — without exposing your data.",
    type: "website",
  },
};

import { AuthProvider } from "@/components/providers/AuthProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "CivisGuard",
              "url": "https://civisguard.com",
              "logo": "https://civisguard.com/logo.png",
              "description": "AI-Powered Privacy Intelligence Platform",
              "sameAs": [
                "https://x.com/civisguard",
                "https://linkedin.com/company/civisguard"
              ]
            }),
          }}
        />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
