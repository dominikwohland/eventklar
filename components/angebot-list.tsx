import { FileText } from "lucide-react";
import { ermittleVerbindlicheVersion } from "@/lib/angebot";
import {
  centZuEuroEingabe,
  formatiereDatum,
  formatiereEuro,
} from "@/lib/reservation";
import { AngebotEntwurf } from "./angebot-entwurf";
import { Badge, Card, EmptyState } from "./ui";

export type AngebotAnzeige = {
  id: number;
  versionsnummer: number;
  leistungsumfang: string;
  angebotspreis: number;
  bestaetigtAm: Date | null;
};

export function AngebotList({ versionen }: { versionen: AngebotAnzeige[] }) {
  if (versionen.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="size-5" aria-hidden />}
        title="Noch kein Angebot"
        description="Lege rechts den ersten Entwurf an. Verbindlich wird er erst, wenn du ihn als bestätigt einträgst."
      />
    );
  }

  const verbindlich = ermittleVerbindlicheVersion(versionen);

  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-muted tabular-nums ring-1 ring-line">
        {verbindlich
          ? `Es gilt Version ${verbindlich.versionsnummer} mit ${formatiereEuro(verbindlich.angebotspreis)}.`
          : "Noch keine Version ist bestätigt, alle Fassungen sind Entwürfe."}
      </p>
      <ul className="space-y-3">
        {versionen.map((version) => (
          <li key={version.id}>
            <Card className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium tabular-nums">
                    Version {version.versionsnummer}
                  </p>
                  {version.id === verbindlich?.id ? (
                    <Badge tone="success">Verbindlich</Badge>
                  ) : version.bestaetigtAm ? (
                    <Badge tone="muted">Abgelöst</Badge>
                  ) : (
                    <Badge tone="warning">Entwurf</Badge>
                  )}
                </div>
                <span className="font-display text-lg font-semibold tabular-nums">
                  {formatiereEuro(version.angebotspreis)}
                </span>
              </div>
              <p className="whitespace-pre-line break-words text-sm">
                {version.leistungsumfang}
              </p>
              {version.bestaetigtAm ? (
                <p className="text-xs text-muted tabular-nums">
                  Bestätigt am {formatiereDatum(version.bestaetigtAm)}
                </p>
              ) : (
                <AngebotEntwurf
                  version={{
                    id: version.id,
                    leistungsumfang: version.leistungsumfang,
                    angebotspreis: centZuEuroEingabe(version.angebotspreis),
                  }}
                />
              )}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
