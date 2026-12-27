export const ERFAHRUNGSSTATUS = ["Stamm", "Neu"] as const;
export type Erfahrungsstatus = (typeof ERFAHRUNGSSTATUS)[number];

export const KONTAKTART = ["regulär", "privat"] as const;
export type Kontaktart = (typeof KONTAKTART)[number];

export const ANLASS = ["hochzeit", "firma"] as const;
export type Anlass = (typeof ANLASS)[number];

export type Dienstleister = {
  id: number;
  name: string;
  kontaktangabe: string | null;
  erfahrungsstatus: string;
  kontaktart: string;
};

export function istErfahrungsstatus(wert: string): wert is Erfahrungsstatus {
  return (ERFAHRUNGSSTATUS as readonly string[]).includes(wert);
}

export function istKontaktart(wert: string): wert is Kontaktart {
  return (KONTAKTART as readonly string[]).includes(wert);
}

export type AuswahlEingabe = {
  anlass: Anlass;
  ersatz?: boolean;
};

export type AuswahlErgebnis = {
  /** Passend zum Anlass sortiert, Empfehlung zuerst. */
  sortiert: Dienstleister[];
  /** Der empfohlene Dienstleister oder null, wenn keiner passt. */
  empfehlung: Dienstleister | null;
  /** Hinweis zum Auswahlkontext, z. B. im Ersatzfall. */
  hinweis: string | null;
};

/**
 * BR1 – Dienstleisterauswahl:
 * - Hochzeit: private Floristik-/Tortenkontakte zuerst; private Partner werden
 *   nicht durch günstigere reguläre ersetzt.
 * - Firmenveranstaltung: reguläre Liste, Stamm vor Neu. Private Kontakte
 *   stehen am Ende und werden nie empfohlen.
 * - Kurzfristiger Ausfall (ersatz = true): neue Anbieter sind zulässig und
 *   werden nach den Stamm-Anbietern einsortiert.
 */
export function waehleDienstleister(
  alle: Dienstleister[],
  { anlass, ersatz = false }: AuswahlEingabe,
): AuswahlErgebnis {
  const istPrivat = (d: Dienstleister) => d.kontaktart === "privat";
  const istStamm = (d: Dienstleister) => d.erfahrungsstatus === "Stamm";

  const sortiert = [...alle].sort((a, b) => {
    // Hochzeit: private Kontakte zuerst, sonst zuletzt; danach Stamm vor Neu.
    const privat = Number(istPrivat(b)) - Number(istPrivat(a));
    if (privat !== 0) return anlass === "hochzeit" ? privat : -privat;
    const stamm = Number(istStamm(b)) - Number(istStamm(a));
    if (stamm !== 0) return stamm;
    return a.name.localeCompare(b.name, "de");
  });

  const erster = sortiert[0] ?? null;
  const empfehlung =
    erster !== null && anlass === "firma" && istPrivat(erster) ? null : erster;
  const hinweis = ersatz
    ? "Ersatzfall: Bei kurzfristigem Ausfall darf auch ein neuer Anbieter einspringen."
    : null;
  return { sortiert, empfehlung, hinweis };
}
