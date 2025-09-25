import type { Metadata } from "next";
import { Pathway_Gothic_One, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const headingFont = Pathway_Gothic_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Holotable Equation Solver",
  description: "Solve galactic equations with a Star Wars inspired CAS interface.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${bodyFont.variable} ${headingFont.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
