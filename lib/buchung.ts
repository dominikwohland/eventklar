export const BUCHUNGSSTATUS = [
  "angefragt",
  "zugesagt",
  "vertraglich bestätigt",
  "abgesagt",
] as const;
export type Buchungsstatus = (typeof BUCHUNGSSTATUS)[number];

export const VERBINDLICHKEITSGRUND = [
  "E-Mail-Zusage",
  "Vertragsunterschrift",
] as const;
export type Verbindlichkeitsgrund = (typeof VERBINDLICHKEITSGRUND)[number];

export function istBuchungsstatus(wert: string): wert is Buchungsstatus {
  return (BUCHUNGSSTATUS as readonly string[]).includes(wert);
}

export function istVerbindlichkeitsgrund(
  wert: string,
): wert is Verbindlichkeitsgrund {
  return (VERBINDLICHKEITSGRUND as readonly string[]).includes(wert);
}

/** BR3 – Normalfall: Dienstleister sind spätestens drei Wochen vor dem Event bestätigt. */
export const BESTAETIGUNGSFRIST_TAGE_VOR_EVENT = 21;

export function ermittleBestaetigungsfrist(eventdatum: Date): Date {
  const frist = new Date(eventdatum.getTime());
  frist.setUTCDate(frist.getUTCDate() - BESTAETIGUNGSFRIST_TAGE_VOR_EVENT);
  return frist;
}

export type Friststatus = "erfuellt" | "offen" | "ueberschritten";

function tagUTC(datum: Date): number {
  return Date.UTC(
    datum.getUTCFullYear(),
    datum.getUTCMonth(),
    datum.getUTCDate(),
  );
}

/**
 * BR3 – Bestätigungsfrist als Hinweis, keine Sperre: Eine nicht bestätigte
 * Buchung nach der Frist wird als „überschritten" markiert. Kurzfristige
 * Ersatzbuchungen (W1) bleiben dadurch jederzeit erfassbar.
 */
export function ermittleBestaetigungsstatus(
  eventdatum: Date,
  verbindlich: boolean,
  heute: Date = new Date(),
): Friststatus {
  if (verbindlich) {
    return "erfuellt";
  }
  const frist = ermittleBestaetigungsfrist(eventdatum);
  return tagUTC(heute) > tagUTC(frist) ? "ueberschritten" : "offen";
}

export type Nachweisart = "vertrag" | "email" | "keiner";

export type VerbindlichkeitEingabe = {
  buchungsstatus: string;
  erfahrungsstatus: string;
  verbindlichkeitsgrund: string | null;
};

export type Verbindlichkeit = {
  verbindlich: boolean;
  nachweis: Nachweisart;
  begruendung: string;
};

/**
 * BR3 – Dienstleisterbestätigung:
 * - „abgesagt" und „angefragt" sind nie verbindlich.
 * - Vertragsunterschrift ist immer verbindlich.
 * - E-Mail-Zusage genügt nur bei Stamm-Dienstleistern.
 * - Telefonische Zusage (kein Nachweis) genügt nie, auch nicht bei Stamm.
 */
export function ermittleVerbindlichkeit({
  buchungsstatus,
  erfahrungsstatus,
  verbindlichkeitsgrund,
}: VerbindlichkeitEingabe): Verbindlichkeit {
  const nachweis: Nachweisart =
    verbindlichkeitsgrund === "Vertragsunterschrift"
      ? "vertrag"
      : verbindlichkeitsgrund === "E-Mail-Zusage"
        ? "email"
        : "keiner";

  if (buchungsstatus === "abgesagt") {
    return {
      verbindlich: false,
      nachweis,
      begruendung: "Abgesagte Buchungen zählen nicht als verbindlich.",
    };
  }
  if (buchungsstatus === "angefragt") {
    return {
      verbindlich: false,
      nachweis,
      begruendung: "Eine Anfrage ist noch keine verbindliche Zusage.",
    };
  }
  if (nachweis === "vertrag") {
    return {
      verbindlich: true,
      nachweis,
      begruendung: "Mit Vertragsunterschrift verbindlich bestätigt.",
    };
  }
  if (nachweis === "email") {
    if (erfahrungsstatus === "Stamm") {
      return {
        verbindlich: true,
        nachweis,
        begruendung:
          "Bei Stamm-Dienstleistern genügt die schriftliche E-Mail-Zusage.",
      };
    }
    return {
      verbindlich: false,
      nachweis,
      begruendung:
        "Bei neuen Dienstleistern ist die Vertragsunterschrift erforderlich.",
    };
  }
  return {
    verbindlich: false,
    nachweis,
    begruendung: "Ohne Nachweis ist die Buchung nicht verbindlich.",
  };
}

export type Angebotsversion = {
  id: number;
  bestaetigt: boolean;
  erstelltAm: Date;
};

/**
 * BR5 – Angebotsversion: Verbindlich ist die letzte bestätigte Fassung. Ein
 * neuerer unbestätigter Entwurf ersetzt sie nicht. (Vollständige
 * Angebotsversionen folgen in F-006.)
 */
export function ermittleVerbindlicheVersion(
  versionen: Angebotsversion[],
): Angebotsversion | null {
  const bestaetigt = versionen.filter((version) => version.bestaetigt);
  if (bestaetigt.length === 0) {
    return null;
  }
  return bestaetigt.reduce((a, b) => (b.erstelltAm > a.erstelltAm ? b : a));
}
