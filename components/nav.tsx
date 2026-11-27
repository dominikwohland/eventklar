"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Hammer, Sparkles, Users } from "lucide-react";

const eintraege = [
  { href: "/kunden", label: "Kunden", icon: Users },
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/dienstleister", label: "Dienstleister", icon: Sparkles },
  { href: "/gewerke", label: "Gewerke", icon: Hammer },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 text-sm">
      {eintraege.map(({ href, label, icon: Icon }) => {
        const aktiv = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={aktiv ? "page" : undefined}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 transition-colors ${
              aktiv
                ? "bg-accent text-accent-ink"
                : "text-muted hover:bg-canvas hover:text-ink"
            }`}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
