import { describe, expect, it } from "vitest";
import {
  ANZAHLUNG_TAGE_VOR_EVENT,
  ermittleReservierungsstatus,
  ermittleRestzahlungsfaelligkeit,
} from "./reservation";

describe("BR2 – Kundenreservierung", () => {
  it("reserviert verbindlich mit Unterschrift und vollständiger Anzahlung", () => {
    const status = ermittleReservierungsstatus({
      kundenunterschriftAm: new Date("2026-05-01"),
      erforderlicheAnzahlung: 300_000,
      eingegangeneAnzahlung: 300_000,
    });

    expect(status.verbindlich).toBe(true);
  });

  it("reserviert auch bei höherer eingegangener Anzahlung verbindlich", () => {
    const status = ermittleReservierungsstatus({
      kundenunterschriftAm: new Date("2026-05-01"),
      erforderlicheAnzahlung: 300_000,
      eingegangeneAnzahlung: 350_000,
    });

    expect(status.verbindlich).toBe(true);
  });

  it("reserviert nicht ohne Kundenunterschrift, auch wenn die Anzahlung vollständig ist", () => {
    const status = ermittleReservierungsstatus({
      kundenunterschriftAm: null,
      erforderlicheAnzahlung: 300_000,
      eingegangeneAnzahlung: 300_000,
    });

    expect(status.verbindlich).toBe(false);
    expect(status.anzahlungVollstaendig).toBe(true);
    expect(status.unterschriftVorhanden).toBe(false);
  });

  it("reserviert nicht ohne eingegangene Anzahlung, auch mit Unterschrift", () => {
    const status = ermittleReservierungsstatus({
      kundenunterschriftAm: new Date("2026-05-01"),
      erforderlicheAnzahlung: 300_000,
      eingegangeneAnzahlung: 0,
    });

    expect(status.verbindlich).toBe(false);
    expect(status.unterschriftVorhanden).toBe(true);
    expect(status.anzahlungVollstaendig).toBe(false);
  });

  it("reserviert nicht bei nur teilweise eingegangener Anzahlung", () => {
    const status = ermittleReservierungsstatus({
      kundenunterschriftAm: new Date("2026-05-01"),
      erforderlicheAnzahlung: 300_000,
      eingegangeneAnzahlung: 299_999,
    });

    expect(status.verbindlich).toBe(false);
    expect(status.anzahlungVollstaendig).toBe(false);
  });

  it("reserviert nicht ohne geforderten Betrag, auch mit Unterschrift", () => {
    for (const eingegangeneAnzahlung of [0, 300_000]) {
      const status = ermittleReservierungsstatus({
        kundenunterschriftAm: new Date("2026-05-01"),
        erforderlicheAnzahlung: 0,
        eingegangeneAnzahlung,
      });

      expect(status.verbindlich).toBe(false);
      expect(status.anzahlungVollstaendig).toBe(false);
    }
  });
});

describe("BR2 – Restzahlungsfrist", () => {
  it("fällt auf 14 Tage vor dem Eventdatum", () => {
    const faelligkeit = ermittleRestzahlungsfaelligkeit(
      new Date("2026-06-20T00:00:00.000Z"),
    );

    expect(ANZAHLUNG_TAGE_VOR_EVENT).toBe(14);
    expect(faelligkeit.toISOString().slice(0, 10)).toBe("2026-06-06");
  });

  it("rechnet über Monatsgrenzen hinweg korrekt", () => {
    const faelligkeit = ermittleRestzahlungsfaelligkeit(
      new Date("2026-03-05T00:00:00.000Z"),
    );

    expect(faelligkeit.toISOString().slice(0, 10)).toBe("2026-02-19");
  });
});
