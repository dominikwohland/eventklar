import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import {
  ermittleReservierungsstatus,
  formatiereDatum,
  formatiereEuro,
} from "@/lib/reservation";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event.findMany({
    orderBy: { eventdatum: "asc" },
    include: { kunde: true, reservierungsnachweis: true },
  });

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-12">
      <PageHeader
        eyebrow="Kleist Events"
        title="Events"
        description="Alle Veranstaltungen mit Datum, Kunde und Reservierungsstand."
      />

      {events.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="size-5" aria-hidden />}
          title="Noch keine Events"
          description="Öffne einen Kunden und lege dort das erste Event an."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-canvas/60 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">Event</th>
                <th className="px-6 py-3 font-medium">Kunde</th>
                <th className="px-6 py-3 font-medium">Datum</th>
                <th className="px-6 py-3 text-right font-medium">Budget</th>
                <th className="px-6 py-3 text-right font-medium">Reservierung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {events.map((event) => {
                const status = ermittleReservierungsstatus({
                  kundenunterschriftAm:
                    event.reservierungsnachweis?.kundenunterschriftAm ?? null,
                  erforderlicheAnzahlung:
                    event.reservierungsnachweis?.erforderlicheAnzahlung ?? 0,
                  eingegangeneAnzahlung:
                    event.reservierungsnachweis?.eingegangeneAnzahlung ?? 0,
                });
                return (
                  <tr key={event.id} className="transition-colors hover:bg-canvas/60">
                    <td className="px-6 py-4">
                      <Link
                        href={`/events/${event.id}`}
                        className="font-medium transition-colors hover:text-accent"
                      >
                        {event.bezeichnung}
                      </Link>
                      {event.locationangabe ? (
                        <p className="text-xs text-muted">
                          {event.locationangabe}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-6 py-4 text-muted">{event.kunde.name}</td>
                    <td className="px-6 py-4 text-muted tabular-nums">
                      {formatiereDatum(event.eventdatum)}
                    </td>
                    <td className="px-6 py-4 text-right tabular-nums">
                      {formatiereEuro(event.gesamtplanbudget)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {status.verbindlich ? (
                        <Badge tone="success">Verbindlich</Badge>
                      ) : (
                        <Badge tone="muted">Unverbindlich</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </main>
  );
}
