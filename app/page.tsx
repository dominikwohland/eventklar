import Link from "next/link";
import { CalendarDays, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buttonClass, Card, EmptyState } from "@/components/ui";
import { formatiereDatum } from "@/lib/reservation";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [kundenAnzahl, events] = await Promise.all([
    prisma.kunde.count(),
    prisma.event.findMany({
      orderBy: { eventdatum: "asc" },
      take: 5,
      include: { kunde: true, reservierungsnachweis: true },
    }),
  ]);

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-6 py-12">
      <div className="space-y-3">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
          Kleist Events
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Willkommen zurück
        </h1>
        <p className="max-w-prose text-muted">
          Kunden, Events und Reservierungen an einem Ort. Starte mit einem
          Kunden und lege dazu das erste Event an.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/kunden" className={buttonClass}>
          <Users className="size-4" aria-hidden />
          Kunden
        </Link>
        <Link
          href="/events"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-canvas"
        >
          <CalendarDays className="size-4" aria-hidden />
          Events
        </Link>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Nächste Events</h2>
          <span className="text-sm text-muted tabular-nums">
            {kundenAnzahl} {kundenAnzahl === 1 ? "Kunde" : "Kunden"}
          </span>
        </div>
        {events.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="size-5" aria-hidden />}
            title="Noch keine Events"
            description="Sobald du einen Kunden anlegst und ein Event erfasst, erscheint es hier."
          />
        ) : (
          <ul className="divide-y divide-line">
            {events.map((event) => (
              <li key={event.id}>
                <Link
                  href={`/events/${event.id}`}
                  className="flex items-center justify-between gap-4 py-3 transition-colors hover:text-accent"
                >
                  <div>
                    <p className="font-medium">{event.bezeichnung}</p>
                    <p className="text-sm text-muted">{event.kunde.name}</p>
                  </div>
                  <span className="text-sm text-muted tabular-nums">
                    {formatiereDatum(event.eventdatum)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </main>
  );
}
