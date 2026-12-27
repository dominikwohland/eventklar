import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  Badge,
  EmptyState,
  Page,
  PageHeader,
  Table,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from "@/components/ui";
import { zaehleAufgaben } from "@/lib/aufgabe";
import {
  ermittleReservierungsstatus,
  formatiereDatum,
  formatiereEuro,
} from "@/lib/reservation";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event.findMany({
    orderBy: { eventdatum: "asc" },
    include: { kunde: true, reservierungsnachweis: true, aufgaben: true },
  });

  return (
    <Page>
      <PageHeader
        eyebrow="Kleist Events"
        title="Events"
        description="Alle Veranstaltungen mit Datum, Kunde, offenen Aufgaben und Reservierungsstand."
      />

      {events.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="size-5" aria-hidden />}
          title="Noch keine Events"
          description="Öffne einen Kunden und lege dort das erste Event an."
        />
      ) : (
        <Table>
          <THead>
            <Th>Event</Th>
            <Th>Kunde</Th>
            <Th>Datum</Th>
            <Th align="right">Budget</Th>
            <Th align="right">Offene Aufgaben</Th>
            <Th align="right">Reservierung</Th>
          </THead>
          <TBody>
            {events.map((event) => {
              const status = ermittleReservierungsstatus({
                kundenunterschriftAm:
                  event.reservierungsnachweis?.kundenunterschriftAm ?? null,
                erforderlicheAnzahlung:
                  event.reservierungsnachweis?.erforderlicheAnzahlung ?? 0,
                eingegangeneAnzahlung:
                  event.reservierungsnachweis?.eingegangeneAnzahlung ?? 0,
              });
              const aufgaben = zaehleAufgaben(event.aufgaben);
              return (
                <Tr key={event.id}>
                  <Td>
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
                  </Td>
                  <Td className="text-muted">{event.kunde.name}</Td>
                  <Td className="text-muted tabular-nums">
                    {formatiereDatum(event.eventdatum)}
                  </Td>
                  <Td align="right" className="tabular-nums">
                    {formatiereEuro(event.gesamtplanbudget)}
                  </Td>
                  <Td align="right" className="tabular-nums">
                    {aufgaben.offen}
                    {aufgaben.ueberfaellig > 0 ? (
                      <p className="whitespace-nowrap text-xs font-medium text-amber-800">
                        {aufgaben.ueberfaellig} überfällig
                      </p>
                    ) : null}
                  </Td>
                  <Td align="right">
                    {status.verbindlich ? (
                      <Badge tone="success">Verbindlich</Badge>
                    ) : (
                      <Badge tone="muted">Unverbindlich</Badge>
                    )}
                  </Td>
                </Tr>
              );
            })}
          </TBody>
        </Table>
      )}
    </Page>
  );
}
