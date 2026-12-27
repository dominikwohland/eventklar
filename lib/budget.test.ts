import { describe, expect, it } from "vitest";
import { berechneBudget, pruefeFreigabe, summeVerbindlich } from "./budget";
import { euroZuCent } from "./reservation";

const CATERING = { id: 1, bezeichnung: "Catering" };
const PERSONAL = { id: 2, bezeichnung: "Personal" };

function buchung(
  vereinbarterPreis: number,
  gewerk = CATERING,
  zustand: { verbindlich?: boolean; abgesagt?: boolean } = {},
) {
  return {
    vereinbarterPreis,
    gewerk,
    verbindlich: zustand.verbindlich ?? true,
    abgesagt: zustand.abgesagt ?? false,
  };
}

describe("BR4 – Persönliche Freigabe", () => {
  it("verlangt eine Freigabe, wenn die Summe steigt", () => {
    expect(
      pruefeFreigabe({ bisher: 800_000, neu: 900_000, freigegebeneSumme: null }),
    ).toEqual({ noetig: true, erlaubt: false });
  });

  it("erlaubt das Speichern, wenn genau die neue Summe freigegeben ist", () => {
    expect(
      pruefeFreigabe({
        bisher: 800_000,
        neu: 900_000,
        freigegebeneSumme: 900_000,
      }).erlaubt,
    ).toBe(true);
  });

  it("lässt eine Freigabe für einen anderen Betrag nicht gelten", () => {
    expect(
      pruefeFreigabe({
        bisher: 800_000,
        neu: 950_000,
        freigegebeneSumme: 900_000,
      }).erlaubt,
    ).toBe(false);
  });

  it("verlangt keine Freigabe bei gleicher oder sinkender Summe", () => {
    for (const neu of [800_000, 700_000]) {
      expect(
        pruefeFreigabe({ bisher: 800_000, neu, freigegebeneSumme: null }),
      ).toEqual({ noetig: false, erlaubt: true });
    }
  });
});

describe("Budget je Event", () => {
  it("rechnet das Beispiel aus der SPEC: 10.000 von 20.000 Euro", () => {
    const budget = berechneBudget({
      gesamtplanbudget: 2_000_000,
      buchungen: [buchung(800_000), buchung(200_000, PERSONAL)],
      planansaetze: [],
    });

    expect(budget.verbindlich).toBe(1_000_000);
    expect(budget.verbleibend).toBe(1_000_000);
    expect(budget.prozent).toBe(50);
    expect(budget.gewerke.map((z) => [z.bezeichnung, z.verbindlich])).toEqual([
      ["Catering", 800_000],
      ["Personal", 200_000],
    ]);
  });

  it("führt unverbindliche Buchungen getrennt und lässt Absagen weg", () => {
    const budget = berechneBudget({
      gesamtplanbudget: 2_000_000,
      buchungen: [
        buchung(800_000),
        buchung(300_000, CATERING, { verbindlich: false }),
        buchung(500_000, PERSONAL, { verbindlich: false, abgesagt: true }),
      ],
      planansaetze: [],
    });

    expect(budget.verbindlich).toBe(800_000);
    expect(budget.unverbindlich).toBe(300_000);
    expect(budget.gewerke).toHaveLength(1);
  });

  it("vergleicht Plan und Ist je Gewerk, auch ohne Buchung oder Plan", () => {
    const budget = berechneBudget({
      gesamtplanbudget: 2_000_000,
      buchungen: [buchung(800_000), buchung(1, { id: 3, bezeichnung: "Technik" })],
      planansaetze: [
        { planbetrag: 700_000, planungsnotiz: null, gewerk: CATERING },
        { planbetrag: 200_000, planungsnotiz: "2 Kräfte", gewerk: PERSONAL },
      ],
    });

    expect(budget.verplant).toBe(900_000);
    expect(
      budget.gewerke.map((z) => [z.plan, z.verbindlich, z.ueberschritten]),
    ).toEqual([
      [700_000, 800_000, true],
      [200_000, 0, false],
      [null, 1, false],
    ]);
  });

  it("markiert eine Überschreitung des Gesamtbudgets", () => {
    const budget = berechneBudget({
      gesamtplanbudget: 1_000_000,
      buchungen: [buchung(1_300_000)],
      planansaetze: [],
    });

    expect(budget.ueberschritten).toBe(true);
    expect(budget.prozent).toBe(130);
    expect(budget.verbleibend).toBe(-300_000);
  });

  it("berechnet bei einem Budget von null keinen Prozentwert", () => {
    const budget = berechneBudget({
      gesamtplanbudget: 0,
      buchungen: [buchung(100)],
      planansaetze: [],
    });

    expect(budget.prozent).toBeNull();
    expect(budget.ueberschritten).toBe(true);
  });

  it("summiert nur verbindliche Buchungen", () => {
    expect(
      summeVerbindlich([buchung(100), buchung(50, CATERING, { verbindlich: false })]),
    ).toBe(100);
  });
});

describe("Euro-Eingabe", () => {
  it("liest deutsche Schreibweisen", () => {
    expect(
      ["8000", "1.500,50", "1500,5", "12.000"].map(euroZuCent),
    ).toEqual([800_000, 150_050, 150_050, 1_200_000]);
  });

  it("weist mehrdeutige und ungültige Eingaben ab", () => {
    for (const eingabe of ["1500.50", "12abc", "-5", ""]) {
      expect(euroZuCent(eingabe)).toBeNaN();
    }
  });
});
