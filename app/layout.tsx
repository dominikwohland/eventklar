import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import { CalendarDays, Hammer, Sparkles, Users } from "lucide-react";
import "./globals.css";

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const heading = Fraunces({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: "eventklar",
  description: "Eventplanung für Kleist Events",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className={`${body.variable} ${heading.variable}`}>
      <body>
        <header className="border-b border-line bg-surface/80 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="font-display text-xl font-semibold tracking-tight"
            >
              eventklar
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link
                href="/kunden"
                className="flex items-center gap-2 rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink"
              >
                <Users className="size-4" aria-hidden />
                Kunden
              </Link>
              <Link
                href="/events"
                className="flex items-center gap-2 rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink"
              >
                <CalendarDays className="size-4" aria-hidden />
                Events
              </Link>
              <Link
                href="/dienstleister"
                className="flex items-center gap-2 rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink"
              >
                <Sparkles className="size-4" aria-hidden />
                Dienstleister
              </Link>
              <Link
                href="/gewerke"
                className="flex items-center gap-2 rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink"
              >
                <Hammer className="size-4" aria-hidden />
                Gewerke
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
