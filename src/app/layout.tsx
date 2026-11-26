import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AirAlly — GenAI Urban Air Quality Assistant",
  description:
    "Intelligent, privacy-first assistant helping families navigate severe winter smog with low-emission routines, indoor hacks, and measurable impact tracking.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased selection:bg-teal-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
