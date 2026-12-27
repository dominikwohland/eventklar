export const BEARBEITUNGSSTATUS = [
  "offen",
  "in Bearbeitung",
  "blockiert",
  "erledigt",
] as const;
export type Bearbeitungsstatus = (typeof BEARBEITUNGSSTATUS)[number];

export function istBearbeitungsstatus(
  wert: string,
): wert is Bearbeitungsstatus {
  return (BEARBEITUNGSSTATUS as readonly string[]).includes(wert);
}

export type Aufgabenstand = {
  faelligkeit: Date;
  bearbeitungsstatus: string;
};

/** Kalendertag in Deutschland als "JJJJ-MM-TT", unabhängig von der Serverzeit. */
function kalendertag(zeitpunkt: Date): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Berlin",
  }).format(zeitpunkt);
}

/**
 * Überfälligkeit wird abgeleitet, nicht gespeichert: Eine nicht erledigte
 * Aufgabe ist ab dem Tag nach ihrer Fälligkeit überfällig.
 */
export function istUeberfaellig(
  aufgabe: Aufgabenstand,
  heute: Date = new Date(),
): boolean {
  return (
    aufgabe.bearbeitungsstatus !== "erledigt" &&
    aufgabe.faelligkeit.toISOString().slice(0, 10) < kalendertag(heute)
  );
}

/** Nach Fälligkeit sortiert, erledigte Aufgaben am Ende. */
export function sortiereAufgaben<T extends Aufgabenstand>(aufgaben: T[]): T[] {
  return [...aufgaben].sort(
    (a, b) =>
      Number(a.bearbeitungsstatus === "erledigt") -
        Number(b.bearbeitungsstatus === "erledigt") ||
      a.faelligkeit.getTime() - b.faelligkeit.getTime(),
  );
}

/** Zählt alle nicht erledigten Aufgaben; überfällige sind darin enthalten. */
export function zaehleAufgaben(
  aufgaben: Aufgabenstand[],
  heute: Date = new Date(),
): { offen: number; ueberfaellig: number } {
  return {
    offen: aufgaben.filter((a) => a.bearbeitungsstatus !== "erledigt").length,
    ueberfaellig: aufgaben.filter((a) => istUeberfaellig(a, heute)).length,
  };
}

export type Aufgabenangaben = {
  titel: string;
  faelligkeit: Date;
  bearbeitungsstatus: Bearbeitungsstatus;
  zustaendigkeit: string | null;
};

/** Liest ein Datum "JJJJ-MM-TT"; unmögliche Tage wie der 31.02. ergeben null. */
function leseDatum(wert: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(wert)) {
    return null;
  }
  const datum = new Date(`${wert}T00:00:00.000Z`);
  return !Number.isNaN(datum.getTime()) &&
    datum.toISOString().slice(0, 10) === wert
    ? datum
    : null;
}

/** Titel, Fälligkeit und Status sind Pflicht, die Zuständigkeit ist freiwillig. */
export function pruefeAufgabe(eingabe: {
  titel: string;
  faelligkeit: string;
  bearbeitungsstatus: string;
  zustaendigkeit: string;
}):
  | { angaben: Aufgabenangaben }
  | { fehler: string; feld: "titel" | "faelligkeit" | "bearbeitungsstatus" } {
  const titel = eingabe.titel.trim();
  if (titel === "") {
    return { feld: "titel", fehler: "Bitte einen Titel angeben." };
  }
  const faelligkeit = leseDatum(eingabe.faelligkeit);
  if (faelligkeit === null) {
    return {
      feld: "faelligkeit",
      fehler: "Bitte eine gültige Fälligkeit angeben.",
    };
  }
  if (!istBearbeitungsstatus(eingabe.bearbeitungsstatus)) {
    return {
      feld: "bearbeitungsstatus",
      fehler: "Bitte einen gültigen Bearbeitungsstatus wählen.",
    };
  }
  return {
    angaben: {
      titel,
      faelligkeit,
      bearbeitungsstatus: eingabe.bearbeitungsstatus,
      zustaendigkeit: eingabe.zustaendigkeit.trim() || null,
    },
  };
}
