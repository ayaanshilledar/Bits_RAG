import type { Metadata } from "next";
import "./globals.css";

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
      <body className="bg-dark-bg text-white min-h-screen">
        {children}
      </body>
    </html>
  );
}

