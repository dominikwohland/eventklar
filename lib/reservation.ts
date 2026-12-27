export const ANZAHLUNG_TAGE_VOR_EVENT = 14;

export type Reservierungsdaten = {
  kundenunterschriftAm: Date | null;
  erforderlicheAnzahlung: number;
  eingegangeneAnzahlung: number;
};

export type Reservierungsstatus = {
  verbindlich: boolean;
  unterschriftVorhanden: boolean;
  anzahlungVollstaendig: boolean;
};

/**
 * BR2 – Kundenreservierung: Verbindlich reserviert wird nur mit Kundenunterschrift
 * UND eingegangener Anzahlung. Eine Angebotsannahme oder ausgestellte Rechnung
 * allein genügt nicht. Ohne geforderten Betrag gilt keine Anzahlung als
 * eingegangen.
 */
export function ermittleReservierungsstatus(
  daten: Reservierungsdaten,
): Reservierungsstatus {
  const unterschriftVorhanden = daten.kundenunterschriftAm !== null;
  const anzahlungVollstaendig =
    daten.erforderlicheAnzahlung > 0 &&
    daten.eingegangeneAnzahlung >= daten.erforderlicheAnzahlung;

  return {
    verbindlich: unterschriftVorhanden && anzahlungVollstaendig,
    unterschriftVorhanden,
    anzahlungVollstaendig,
  };
}

/** BR2 – Die Restzahlung ist 14 Tage vor dem Event fällig. */
export function ermittleRestzahlungsfaelligkeit(eventdatum: Date): Date {
  const faelligkeit = new Date(eventdatum.getTime());
  faelligkeit.setUTCDate(faelligkeit.getUTCDate() - ANZAHLUNG_TAGE_VOR_EVENT);
  return faelligkeit;
}

/** Beträge werden als ganze Cent gespeichert und in Euro ausgegeben. */
export function formatiereEuro(cent: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(cent / 100);
}

/**
 * Wandelt eine Euro-Eingabe wie "1.500,50" in ganze Cent um. Punkte gelten nur
 * als Tausendertrenner; mehrdeutige Eingaben wie "1500.50" ergeben NaN, statt
 * stillschweigend als 150.050 Euro gelesen zu werden.
 */
export function euroZuCent(eingabe: string): number {
  const wert = eingabe.trim();
  if (!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(wert)) {
    return Number.NaN;
  }
  return Math.round(
    Number.parseFloat(wert.replace(/\./g, "").replace(",", ".")) * 100,
  );
}

/** Cent-Betrag als Euro-Eingabewert für Formularfelder, z. B. "6000" oder "6000,50". */
export function centZuEuroEingabe(cent: number): string {
  return (cent / 100).toLocaleString("de-DE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    useGrouping: false,
  });
}

/** Datum als Wert für ein <input type="date">, z. B. "2026-06-20". */
export function datumZuEingabe(datum: Date | null): string {
  if (datum === null) {
    return "";
  }
  return datum.toISOString().slice(0, 10);
}

/** Datum in deutscher Schreibweise, z. B. "20. Juni 2026". */
export function formatiereDatum(datum: Date): string {
  return new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(datum);
}
