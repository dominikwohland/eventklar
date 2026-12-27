import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  Check as CheckIcon,
  MapPin,
  Minus,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge, Card, FormCard, Page, PageHeader } from "@/components/ui";
import { ReservierungForm } from "@/components/reservierung-form";
import { AngebotForm } from "@/components/angebot-form";
import { AngebotList } from "@/components/angebot-list";
import { AufgabeForm } from "@/components/aufgabe-form";
import { AufgabeList } from "@/components/aufgabe-list";
import { BuchungForm } from "@/components/buchung-form";
import { BuchungList } from "@/components/buchung-list";
import { BudgetUebersicht } from "@/components/budget-uebersicht";
import { GewerkbudgetForm } from "@/components/gewerkbudget-form";
import { zaehleAufgaben } from "@/lib/aufgabe";
import { ermittleVerbindlichkeit } from "@/lib/buchung";
import { berechneBudget } from "@/lib/budget";
import {
  centZuEuroEingabe,
  datumZuEingabe,
  ermittleReservierungsstatus,
  ermittleRestzahlungsfaelligkeit,
  formatiereDatum,
  formatiereEuro,
} from "@/lib/reservation";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = Number.parseInt(id, 10);
  if (!Number.isInteger(eventId)) {
    notFound();
  }

  const [event, dienstleister, gewerke] = await Promise.all([
    prisma.event.findUnique({
      where: { id: eventId },
      include: {
        kunde: true,
        reservierungsnachweis: true,
        aufgaben: { orderBy: { id: "asc" } },
        angebotsversionen: { orderBy: { versionsnummer: "desc" } },
        gewerkbudgets: { include: { gewerk: true } },
        buchungen: {
          orderBy: { id: "asc" },
          include: { dienstleister: true, gewerk: true },
        },
      },
    }),
    prisma.dienstleister.findMany({ orderBy: { name: "asc" } }),
    prisma.gewerk.findMany({ orderBy: { bezeichnung: "asc" } }),
  ]);

  if (!event) {
    notFound();
  }

  const nachweis = event.reservierungsnachweis;
  const status = ermittleReservierungsstatus({
    kundenunterschriftAm: nachweis?.kundenunterschriftAm ?? null,
    erforderlicheAnzahlung: nachweis?.erforderlicheAnzahlung ?? 0,
    eingegangeneAnzahlung: nachweis?.eingegangeneAnzahlung ?? 0,
  });
  const restzahlung = ermittleRestzahlungsfaelligkeit(event.eventdatum);

  const budget = berechneBudget({
    gesamtplanbudget: event.gesamtplanbudget,
    buchungen: event.buchungen.map((buchung) => ({
      vereinbarterPreis: buchung.vereinbarterPreis,
      abgesagt: buchung.buchungsstatus === "abgesagt",
      verbindlich: ermittleVerbindlichkeit({
        buchungsstatus: buchung.buchungsstatus,
        erfahrungsstatus: buchung.dienstleister.erfahrungsstatus,
        verbindlichkeitsgrund: buchung.verbindlichkeitsgrund,
      }).verbindlich,
      gewerk: buchung.gewerk,
    })),
    planansaetze: event.gewerkbudgets,
  });

  const aufgabenstand = zaehleAufgaben(event.aufgaben);

  return (
    <Page>
      <Link
        href="/events"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Alle Events
      </Link>

      <PageHeader
        eyebrow="Event"
        title={event.bezeichnung}
        description={event.kunde.name}
        action={
          status.verbindlich ? (
            <Badge tone="success">Verbindlich reserviert</Badge>
          ) : (
            <Badge tone="warning">Unverbindlich</Badge>
          )
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card className="space-y-5">
            <h2 className="font-display text-lg font-semibold">Eckdaten</h2>
            <dl className="grid gap-5 sm:grid-cols-2">
              <Detail
                icon={<CalendarClock className="size-4" aria-hidden />}
                label="Eventdatum"
                value={formatiereDatum(event.eventdatum)}
              />
              <Detail
                icon={<User className="size-4" aria-hidden />}
                label="Kunde"
                value={event.kunde.name}
              />
              <Detail
                icon={<MapPin className="size-4" aria-hidden />}
                label="Location"
                value={event.locationangabe ?? "—"}
              />
              <Detail
                icon={<CalendarClock className="size-4" aria-hidden />}
                label="Restzahlung fällig"
                value={formatiereDatum(restzahlung)}
              />
            </dl>
            <div className="flex items-center justify-between border-t border-line pt-5">
              <span className="text-sm text-muted">Gesamtplanbudget</span>
              <span className="font-display text-2xl font-semibold tabular-nums">
                {formatiereEuro(event.gesamtplanbudget)}
              </span>
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-display text-lg font-semibold">
              Reservierungsstand
            </h2>
            <ul className="space-y-2 text-sm">
              <Check
                ok={status.unterschriftVorhanden}
                label="Kundenunterschrift liegt vor"
              />
              <Check
                ok={status.anzahlungVollstaendig}
                label="Anzahlung ist eingegangen"
              />
            </ul>
            <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-muted">
              {status.verbindlich
                ? "Das Event ist verbindlich reserviert."
                : "Solange Unterschrift oder Anzahlung fehlen, ist das Event nicht verbindlich reserviert. Eine Angebotsannahme allein genügt nicht."}
            </p>
          </Card>
        </div>

        <FormCard title="Reservierungsnachweis">
          <ReservierungForm
            eventId={event.id}
            defaultValues={{
              kundenunterschriftAm: datumZuEingabe(
                nachweis?.kundenunterschriftAm ?? null,
              ),
              erforderlicheAnzahlung: centZuEuroEingabe(
                nachweis?.erforderlicheAnzahlung ?? 0,
              ),
              eingegangeneAnzahlung: centZuEuroEingabe(
                nachweis?.eingegangeneAnzahlung ?? 0,
              ),
            }}
          />
        </FormCard>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">
              Kundenangebot
            </h2>
            <span className="text-sm text-muted tabular-nums">
              {event.angebotsversionen.length}{" "}
              {event.angebotsversionen.length === 1 ? "Version" : "Versionen"}
            </span>
          </div>
          <AngebotList versionen={event.angebotsversionen} />
        </div>

        <FormCard title="Neue Angebotsversion">
          <AngebotForm eventId={event.id} />
        </FormCard>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <BudgetUebersicht budget={budget} />

        <FormCard title="Planbetrag je Gewerk">
          <GewerkbudgetForm
            eventId={event.id}
            gewerke={gewerke.map((g) => ({ id: g.id, name: g.bezeichnung }))}
            planansaetze={event.gewerkbudgets.map((plan) => ({
              gewerkId: plan.gewerkId,
              planbetrag: centZuEuroEingabe(plan.planbetrag),
              planungsnotiz: plan.planungsnotiz ?? "",
            }))}
          />
        </FormCard>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Buchungen</h2>
            <span className="text-sm text-muted tabular-nums">
              {event.buchungen.length}{" "}
              {event.buchungen.length === 1 ? "Buchung" : "Buchungen"}
            </span>
          </div>
          <BuchungList
            buchungen={event.buchungen}
            eventdatum={event.eventdatum}
          />
        </div>

        <FormCard title="Buchung anlegen">
          <BuchungForm
            eventId={event.id}
            dienstleister={dienstleister.map((d) => ({
              id: d.id,
              name: d.name,
            }))}
            gewerke={gewerke.map((g) => ({ id: g.id, name: g.bezeichnung }))}
          />
        </FormCard>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Aufgaben</h2>
            <span className="text-sm text-muted tabular-nums">
              {aufgabenstand.offen} offen
              {aufgabenstand.ueberfaellig > 0
                ? `, davon ${aufgabenstand.ueberfaellig} überfällig`
                : ""}
            </span>
          </div>
          <AufgabeList aufgaben={event.aufgaben} />
        </div>

        <FormCard title="Aufgabe anlegen">
          <AufgabeForm eventId={event.id} />
        </FormCard>
      </div>
    </Page>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted">
        {icon}
        {label}
      </dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

function Check({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span
        className={`flex size-5 items-center justify-center rounded-full ${
          ok ? "bg-accent/10 text-accent" : "bg-canvas text-muted"
        }`}
        aria-hidden
      >
        {ok ? <CheckIcon className="size-3" /> : <Minus className="size-3" />}
      </span>
      <span className={ok ? "text-ink" : "text-muted"}>{label}</span>
    </li>
  );
}
