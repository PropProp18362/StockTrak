import "./globals.css";

import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import clsx from "clsx";

import { AppProviders } from "../providers/app-providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-alt" });

export const metadata: Metadata = {
  title: "Aurora Markets",
  description:
    "A premium market intelligence platform offering real-time dashboards, IPO tracking, and actionable insights."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <body
        className={clsx(
          "min-h-screen bg-background text-foreground transition-colors duration-500",
          inter.variable,
          jakarta.variable
        )}
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
