import type { Metadata } from "next";
import { Arimo } from "next/font/google";
import "./globals.css";

const arimo = Arimo({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-arimo",
});

export const metadata: Metadata = {
  title: "Scribe-Local - Clinical Reporting System",
  description: "AI-powered clinical reporting system for doctors and patients",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${arimo.variable} font-sans bg-white text-primary min-h-screen`}>
        {children}
      </body>
    </html>
  );
}

