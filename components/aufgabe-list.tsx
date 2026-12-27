import { CalendarClock, ListTodo, User } from "lucide-react";
import { istUeberfaellig, sortiereAufgaben } from "@/lib/aufgabe";
import { datumZuEingabe, formatiereDatum } from "@/lib/reservation";
import { AufgabeBearbeiten } from "./aufgabe-bearbeiten";
import { Badge, Card, EmptyState } from "./ui";

export type AufgabeAnzeige = {
  id: number;
  titel: string;
  faelligkeit: Date;
  bearbeitungsstatus: string;
  zustaendigkeit: string | null;
};

export function AufgabeList({ aufgaben }: { aufgaben: AufgabeAnzeige[] }) {
  if (aufgaben.length === 0) {
    return (
      <EmptyState
        icon={<ListTodo className="size-5" aria-hidden />}
        title="Noch keine Aufgaben"
        description="Halte im Formular fest, was für dieses Event zu tun ist. Eine Buchung brauchst du dafür nicht."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {sortiereAufgaben(aufgaben).map((aufgabe) => {
        const erledigt = aufgabe.bearbeitungsstatus === "erledigt";
        return (
          <li key={aufgabe.id}>
            <Card className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <p
                  className={`min-w-0 break-words font-medium ${
                    erledigt ? "text-muted line-through" : ""
                  }`}
                >
                  {aufgabe.titel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {istUeberfaellig(aufgabe) ? (
                    <Badge tone="warning">Überfällig</Badge>
                  ) : null}
                  <Badge tone={erledigt ? "success" : "muted"}>
                    {aufgabe.bearbeitungsstatus}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
                <p className="flex items-center gap-1.5 tabular-nums">
                  <CalendarClock className="size-3.5" aria-hidden />
                  Fällig {formatiereDatum(aufgabe.faelligkeit)}
                </p>
                <p className="flex items-center gap-1.5">
                  <User className="size-3.5" aria-hidden />
                  {aufgabe.zustaendigkeit ?? "Niemand zuständig"}
                </p>
              </div>
              <AufgabeBearbeiten
                aufgabe={{
                  id: aufgabe.id,
                  titel: aufgabe.titel,
                  faelligkeit: datumZuEingabe(aufgabe.faelligkeit),
                  zustaendigkeit: aufgabe.zustaendigkeit ?? "",
                  bearbeitungsstatus: aufgabe.bearbeitungsstatus,
                }}
              />
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
