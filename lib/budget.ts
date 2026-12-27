type Kosten = { vereinbarterPreis: number; verbindlich: boolean };

/**
 * Führende Kostensumme (Annahme aus der SPEC): Nur verbindliche Buchungen
 * zählen; Anfragen, unverbindliche Zusagen und Absagen nicht.
 */
export function summeVerbindlich(buchungen: Kosten[]): number {
  return buchungen
    .filter((buchung) => buchung.verbindlich)
    .reduce((summe, buchung) => summe + buchung.vereinbarterPreis, 0);
}

/**
 * BR4 – Persönliche Freigabe: Steigt die Summe der verbindlichen Buchungen,
 * muss Sabine genau die neue Summe freigegeben haben. Eine Freigabe für einen
 * anderen Betrag zählt nicht.
 */
export function pruefeFreigabe({
  bisher,
  neu,
  freigegebeneSumme,
}: {
  bisher: number;
  neu: number;
  freigegebeneSumme: number | null;
}): { noetig: boolean; erlaubt: boolean } {
  const noetig = neu > bisher;
  return { noetig, erlaubt: !noetig || freigegebeneSumme === neu };
}

type GewerkRef = { id: number; bezeichnung: string };

export type BudgetEingabe = {
  gesamtplanbudget: number;
  buchungen: (Kosten & { abgesagt: boolean; gewerk: GewerkRef })[];
  planansaetze: {
    planbetrag: number;
    planungsnotiz: string | null;
    gewerk: GewerkRef;
  }[];
};

export type Gewerkzeile = {
  gewerkId: number;
  bezeichnung: string;
  planungsnotiz: string | null;
  /** null: Für dieses Gewerk ist kein Planbetrag erfasst. */
  plan: number | null;
  verbindlich: number;
  unverbindlich: number;
  ueberschritten: boolean;
};

export type Budget = {
  gesamtplanbudget: number;
  verbindlich: number;
  unverbindlich: number;
  verbleibend: number;
  /** null bei einem Budget von null: Dann wird kein Prozentwert berechnet. */
  prozent: number | null;
  ueberschritten: boolean;
  verplant: number;
  gewerke: Gewerkzeile[];
};

export function berechneBudget({
  gesamtplanbudget,
  buchungen,
  planansaetze,
}: BudgetEingabe): Budget {
  const zeilen = new Map<number, Gewerkzeile>();
  const zeile = (gewerk: GewerkRef): Gewerkzeile => {
    const vorhanden = zeilen.get(gewerk.id);
    if (vorhanden) {
      return vorhanden;
    }
    const neu: Gewerkzeile = {
      gewerkId: gewerk.id,
      bezeichnung: gewerk.bezeichnung,
      planungsnotiz: null,
      plan: null,
      verbindlich: 0,
      unverbindlich: 0,
      ueberschritten: false,
    };
    zeilen.set(gewerk.id, neu);
    return neu;
  };

  for (const ansatz of planansaetze) {
    const eintrag = zeile(ansatz.gewerk);
    eintrag.plan = ansatz.planbetrag;
    eintrag.planungsnotiz = ansatz.planungsnotiz;
  }

  const aktiv = buchungen.filter((buchung) => !buchung.abgesagt);
  for (const buchung of aktiv) {
    const feld = buchung.verbindlich ? "verbindlich" : "unverbindlich";
    zeile(buchung.gewerk)[feld] += buchung.vereinbarterPreis;
  }
  for (const eintrag of zeilen.values()) {
    eintrag.ueberschritten =
      eintrag.plan !== null && eintrag.verbindlich > eintrag.plan;
  }

  const verbindlich = summeVerbindlich(aktiv);
  return {
    gesamtplanbudget,
    verbindlich,
    unverbindlich: aktiv
      .filter((buchung) => !buchung.verbindlich)
      .reduce((summe, buchung) => summe + buchung.vereinbarterPreis, 0),
    verbleibend: gesamtplanbudget - verbindlich,
    prozent:
      gesamtplanbudget === 0 ? null : (verbindlich / gesamtplanbudget) * 100,
    ueberschritten: verbindlich > gesamtplanbudget,
    verplant: planansaetze.reduce((summe, p) => summe + p.planbetrag, 0),
    gewerke: [...zeilen.values()].sort((a, b) =>
      a.bezeichnung.localeCompare(b.bezeichnung, "de"),
    ),
  };
}
