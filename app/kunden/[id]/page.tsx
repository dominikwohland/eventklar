import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Mail, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { EventForm } from "@/components/event-form";
import { ermittleReservierungsstatus, formatiereDatum } from "@/lib/reservation";

export const dynamic = "force-dynamic";

export default async function KundeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const kundeId = Number.parseInt(id, 10);
  if (!Number.isInteger(kundeId)) {
    notFound();
  }

  const kunde = await prisma.kunde.findUnique({
    where: { id: kundeId },
    include: {
      events: {
        orderBy: { eventdatum: "asc" },
        include: { reservierungsnachweis: true },
      },
    },
  });

  if (!kunde) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-12">
      <Link
        href="/kunden"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Alle Kunden
      </Link>

      <PageHeader
        eyebrow="Kunde"
        title={kunde.name}
        description={
          [kunde.email, kunde.telefon].filter(Boolean).join(" · ") ||
          undefined
        }
      />

      <div className="flex flex-wrap gap-4 text-sm text-muted">
        {kunde.email ? (
          <span className="flex items-center gap-1.5">
            <Mail className="size-4" aria-hidden />
            {kunde.email}
          </span>
        ) : null}
        {kunde.telefon ? (
          <span className="flex items-center gap-1.5 tabular-nums">
            <Phone className="size-4" aria-hidden />
            {kunde.telefon}
          </span>
        ) : null}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold">Events</h2>
          {kunde.events.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="size-5" aria-hidden />}
              title="Noch keine Events"
              description="Lege rechts das erste Event für diesen Kunden an."
            />
          ) : (
            <ul className="space-y-3">
              {kunde.events.map((event) => {
                const status = ermittleReservierungsstatus({
                  kundenunterschriftAm:
                    event.reservierungsnachweis?.kundenunterschriftAm ?? null,
                  erforderlicheAnzahlung:
                    event.reservierungsnachweis?.erforderlicheAnzahlung ?? 0,
                  eingegangeneAnzahlung:
                    event.reservierungsnachweis?.eingegangeneAnzahlung ?? 0,
                });
                return (
                  <li key={event.id}>
                    <Link href={`/events/${event.id}`}>
                      <Card className="flex items-center justify-between gap-4 transition hover:border-accent/40">
                        <div className="space-y-1">
                          <p className="font-medium">{event.bezeichnung}</p>
                          <p className="text-sm text-muted tabular-nums">
                            {formatiereDatum(event.eventdatum)}
                            {event.locationangabe
                              ? ` · ${event.locationangabe}`
                              : ""}
                          </p>
                        </div>
                        {status.verbindlich ? (
                          <Badge tone="success">Verbindlich</Badge>
                        ) : (
                          <Badge tone="muted">Unverbindlich</Badge>
                        )}
                      </Card>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <Card className="h-fit space-y-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-accent" aria-hidden />
            <h2 className="font-display text-lg font-semibold">
              Event anlegen
            </h2>
          </div>
          <EventForm kundeId={kunde.id} />
        </Card>
      </div>
    </main>
  );
}
