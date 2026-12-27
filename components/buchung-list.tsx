import { CalendarClock, Sparkles } from "lucide-react";
import {
  ermittleBestaetigungsstatus,
  ermittleVerbindlichkeit,
} from "@/lib/buchung";
import {
  centZuEuroEingabe,
  datumZuEingabe,
  formatiereDatum,
  formatiereEuro,
} from "@/lib/reservation";
import { BuchungBearbeiten } from "./buchung-bearbeiten";
import { Badge, Card, EmptyState } from "./ui";

export type BuchungAnzeige = {
  id: number;
  vereinbarterPreis: number;
  buchungsstatus: string;
  zahlungsfrist: Date | null;
  verbindlichkeitsgrund: string | null;
  dienstleister: { name: string; erfahrungsstatus: string };
  gewerk: { bezeichnung: string };
};

export function BuchungList({
  buchungen,
  eventdatum,
}: {
  buchungen: BuchungAnzeige[];
  eventdatum: Date;
}) {
  if (buchungen.length === 0) {
    return (
      <EmptyState
        icon={<Sparkles className="size-5" aria-hidden />}
        title="Noch keine Buchungen"
        description="Erfasse rechts die erste Buchung. Jede Buchung verbindet einen Dienstleister mit einem Gewerk."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {buchungen.map((buchung) => {
        const verbindlichkeit = ermittleVerbindlichkeit({
          buchungsstatus: buchung.buchungsstatus,
          erfahrungsstatus: buchung.dienstleister.erfahrungsstatus,
          verbindlichkeitsgrund: buchung.verbindlichkeitsgrund,
        });
        const frist = ermittleBestaetigungsstatus(eventdatum, {
          verbindlich: verbindlichkeit.verbindlich,
          abgesagt: buchung.buchungsstatus === "abgesagt",
        });

        return (
          <li key={buchung.id}>
            <Card className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-medium">
                    {buchung.dienstleister.name}
                  </p>
                  <p className="text-sm text-muted">
                    {buchung.gewerk.bezeichnung}
                  </p>
                </div>
                <span className="font-display text-lg font-semibold tabular-nums">
                  {formatiereEuro(buchung.vereinbarterPreis)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="muted">{buchung.buchungsstatus}</Badge>
                {verbindlichkeit.verbindlich ? (
                  <Badge tone="success">Verbindlich</Badge>
                ) : (
                  <Badge tone="warning">Unverbindlich</Badge>
                )}
                {frist === "ueberschritten" ? (
                  <Badge tone="warning">Bestätigungsfrist überschritten</Badge>
                ) : null}
              </div>
              <p className="text-xs text-muted">{verbindlichkeit.begruendung}</p>
              {buchung.zahlungsfrist ? (
                <p className="flex items-center gap-1.5 text-xs text-muted tabular-nums">
                  <CalendarClock className="size-3.5" aria-hidden />
                  Zahlungsfrist {formatiereDatum(buchung.zahlungsfrist)}
                </p>
              ) : null}
              <BuchungBearbeiten
                buchung={{
                  id: buchung.id,
                  vereinbarterPreis: centZuEuroEingabe(
                    buchung.vereinbarterPreis,
                  ),
                  zahlungsfrist: datumZuEingabe(buchung.zahlungsfrist),
                  buchungsstatus: buchung.buchungsstatus,
                  verbindlichkeitsgrund: buchung.verbindlichkeitsgrund ?? "",
                }}
              />
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
