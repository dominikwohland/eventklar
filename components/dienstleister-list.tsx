"use client";

import { useMemo, useState } from "react";
import { Lightbulb, Phone, Sparkles } from "lucide-react";
import {
  waehleDienstleister,
  type Anlass,
  type Dienstleister,
} from "@/lib/dienstleister";
import { Badge, Card, EmptyState } from "./ui";

type Filter = "alle" | "Stamm" | "privat";

const filterLabels: Record<Filter, string> = {
  alle: "Alle",
  Stamm: "Nur Stamm",
  privat: "Nur privat",
};

export function DienstleisterList({
  dienstleister,
}: {
  dienstleister: Dienstleister[];
}) {
  const [anlass, setAnlass] = useState<Anlass>("firma");
  const [ersatz, setErsatz] = useState(false);
  const [filter, setFilter] = useState<Filter>("alle");

  const { sortiert, empfehlung, hinweis } = useMemo(
    () => waehleDienstleister(dienstleister, { anlass, ersatz }),
    [dienstleister, anlass, ersatz],
  );

  const sichtbar = sortiert.filter((d) => {
    if (filter === "alle") return true;
    if (filter === "Stamm") return d.erfahrungsstatus === "Stamm";
    return d.kontaktart === "privat";
  });

  if (dienstleister.length === 0) {
    return (
      <EmptyState
        icon={<Sparkles className="size-5" aria-hidden />}
        title="Noch keine Dienstleister"
        description="Lege rechts den ersten Anbieter an. Danach hilft die Auswahlhilfe, den passenden Kontakt zu finden."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-full border border-line bg-surface p-0.5 text-sm">
          <ToggleButton
            active={anlass === "firma"}
            onClick={() => setAnlass("firma")}
          >
            Firmenveranstaltung
          </ToggleButton>
          <ToggleButton
            active={anlass === "hochzeit"}
            onClick={() => setAnlass("hochzeit")}
          >
            Hochzeit
          </ToggleButton>
        </div>
        <div className="inline-flex rounded-full border border-line bg-surface p-0.5 text-sm">
          {(Object.keys(filterLabels) as Filter[]).map((f) => (
            <ToggleButton
              key={f}
              active={filter === f}
              onClick={() => setFilter(f)}
            >
              {filterLabels[f]}
            </ToggleButton>
          ))}
        </div>
        <label className="inline-flex items-center gap-2 px-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={ersatz}
            onChange={(event) => setErsatz(event.target.checked)}
            className="size-4 accent-accent"
          />
          Kurzfristiger Ersatz
        </label>
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-accent/5 px-4 py-3 text-sm ring-1 ring-accent/15">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <p className="text-ink">
          {empfehlung ? (
            <>
              Empfehlung:{" "}
              <span className="font-medium">{empfehlung.name}</span>
              {anlass === "hochzeit"
                ? " – private Kontakte bleiben bei Hochzeiten erste Wahl."
                : " – Stamm-Anbieter zuerst, solange Preis und Qualität vergleichbar sind."}
            </>
          ) : (
            "Keine Empfehlung: Für Firmenveranstaltungen gilt die reguläre Liste, und dort steht noch niemand."
          )}
          {hinweis ? ` ${hinweis}` : ""}
        </p>
      </div>

      {sichtbar.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="size-5" aria-hidden />}
          title="Kein Anbieter passt zum Filter"
          description="Wähle einen anderen Filter oder lege einen passenden Dienstleister an."
        />
      ) : (
        <ul className="space-y-3">
          {sichtbar.map((d) => (
            <li key={d.id}>
              <Card className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-medium">{d.name}</p>
                  {d.kontaktangabe ? (
                    <p className="flex items-center gap-1.5 text-sm text-muted">
                      <Phone className="size-3.5" aria-hidden />
                      {d.kontaktangabe}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge tone={d.kontaktart === "privat" ? "warning" : "muted"}>
                    {d.kontaktart}
                  </Badge>
                  <Badge tone={d.erfahrungsstatus === "Stamm" ? "success" : "muted"}>
                    {d.erfahrungsstatus}
                  </Badge>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 transition-colors ${
        active
          ? "bg-accent text-accent-ink"
          : "text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
