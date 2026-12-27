import { pruefeFreigabe } from "./budget";
import { euroZuCent } from "./reservation";

type Bestaetigungsstand = {
  versionsnummer: number;
  /** null: Die Version ist noch ein Entwurf. */
  bestaetigtAm: Date | null;
};

/**
 * BR5 – Angebotsversion: Verbindlich ist die zuletzt bestätigte Version. Es
 * zählt der Zeitpunkt der Bestätigung, nicht die Versionsnummer. Ein neuerer
 * unbestätigter Entwurf ersetzt sie nicht.
 */
export function ermittleVerbindlicheVersion<T extends Bestaetigungsstand>(
  versionen: T[],
): T | null {
  let verbindlich: T | null = null;
  let zuletzt = -Infinity;
  for (const version of versionen) {
    if (version.bestaetigtAm === null) {
      continue;
    }
    const zeitpunkt = version.bestaetigtAm.getTime();
    if (
      verbindlich === null ||
      zeitpunkt > zuletzt ||
      (zeitpunkt === zuletzt &&
        version.versionsnummer > verbindlich.versionsnummer)
    ) {
      verbindlich = version;
      zuletzt = zeitpunkt;
    }
  }
  return verbindlich;
}

/**
 * BR4 – Eine preissteigernde Angebotsänderung braucht Sabines Freigabe für
 * genau den neuen Preis. Ohne bisher verbindliche Version (null) gibt es noch
 * keine Änderung und damit nichts freizugeben.
 */
export function pruefeAngebotsfreigabe({
  bisher,
  neu,
  freigegebenerPreis,
}: {
  bisher: number | null;
  neu: number;
  freigegebenerPreis: number | null;
}): { noetig: boolean; erlaubt: boolean } {
  return pruefeFreigabe({
    bisher: bisher ?? neu,
    neu,
    freigegebeneSumme: freigegebenerPreis,
  });
}

export function pruefeAngebotsversion(eingabe: {
  leistungsumfang: string;
  angebotspreis: string;
}):
  | { fehler: string; feld: "leistungsumfang" | "angebotspreis" }
  | { angaben: { leistungsumfang: string; angebotspreis: number } } {
  const leistungsumfang = eingabe.leistungsumfang.trim();
  if (leistungsumfang === "") {
    return {
      fehler: "Bitte den Leistungsumfang angeben.",
      feld: "leistungsumfang",
    };
  }
  const angebotspreis = euroZuCent(eingabe.angebotspreis);
  if (Number.isNaN(angebotspreis)) {
    return {
      fehler: "Bitte einen gültigen Angebotspreis in Euro angeben.",
      feld: "angebotspreis",
    };
  }
  return { angaben: { leistungsumfang, angebotspreis } };
}
