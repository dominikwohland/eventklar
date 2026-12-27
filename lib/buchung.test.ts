import { describe, expect, it } from "vitest";
import {
  BESTAETIGUNGSFRIST_TAGE_VOR_EVENT,
  ermittleBestaetigungsfrist,
  ermittleBestaetigungsstatus,
  ermittleVerbindlichkeit,
  istBuchungsstatus,
  istVerbindlichkeitsgrund,
} from "./buchung";

const EVENT = new Date("2026-06-20T00:00:00.000Z");

describe("BR3 – Dienstleisterbestätigung", () => {
  it("ist mit Vertragsunterschrift verbindlich", () => {
    const { verbindlich, nachweis } = ermittleVerbindlichkeit({
      buchungsstatus: "vertraglich bestätigt",
      erfahrungsstatus: "Neu",
      verbindlichkeitsgrund: "Vertragsunterschrift",
    });

    expect(verbindlich).toBe(true);
    expect(nachweis).toBe("vertrag");
  });

  it("ist bei Stamm-Dienstleistern mit E-Mail-Zusage verbindlich", () => {
    const { verbindlich } = ermittleVerbindlichkeit({
      buchungsstatus: "zugesagt",
      erfahrungsstatus: "Stamm",
      verbindlichkeitsgrund: "E-Mail-Zusage",
    });

    expect(verbindlich).toBe(true);
  });

  it("ist bei neuen Dienstleistern mit E-Mail-Zusage noch nicht verbindlich", () => {
    const { verbindlich } = ermittleVerbindlichkeit({
      buchungsstatus: "zugesagt",
      erfahrungsstatus: "Neu",
      verbindlichkeitsgrund: "E-Mail-Zusage",
    });

    expect(verbindlich).toBe(false);
  });

  it("genügt telefonisch nicht, auch bei Stamm", () => {
    const { verbindlich, nachweis } = ermittleVerbindlichkeit({
      buchungsstatus: "zugesagt",
      erfahrungsstatus: "Stamm",
      verbindlichkeitsgrund: null,
    });

    expect(verbindlich).toBe(false);
    expect(nachweis).toBe("keiner");
  });

  it("zählt abgesagte Buchungen nie als verbindlich", () => {
    const { verbindlich } = ermittleVerbindlichkeit({
      buchungsstatus: "abgesagt",
      erfahrungsstatus: "Stamm",
      verbindlichkeitsgrund: "Vertragsunterschrift",
    });

    expect(verbindlich).toBe(false);
  });

  it("zählt angefragte Buchungen nie als verbindlich", () => {
    const { verbindlich } = ermittleVerbindlichkeit({
      buchungsstatus: "angefragt",
      erfahrungsstatus: "Stamm",
      verbindlichkeitsgrund: "Vertragsunterschrift",
    });

    expect(verbindlich).toBe(false);
  });
});

describe("BR3 – Bestätigungsfrist", () => {
  it("liegt 21 Tage vor dem Eventdatum", () => {
    expect(BESTAETIGUNGSFRIST_TAGE_VOR_EVENT).toBe(21);
    expect(
      ermittleBestaetigungsfrist(EVENT).toISOString().slice(0, 10),
    ).toBe("2026-05-30");
  });

  it("ist bei verbindlicher Buchung erfüllt", () => {
    expect(
      ermittleBestaetigungsstatus(
        EVENT,
        { verbindlich: true, abgesagt: false },
        new Date("2026-07-01"),
      ),
    ).toBe("erfuellt");
  });

  it("ist vor der Frist offen", () => {
    expect(
      ermittleBestaetigungsstatus(
        EVENT,
        { verbindlich: false, abgesagt: false },
        new Date("2026-05-01"),
      ),
    ).toBe("offen");
  });

  it("ist nach der Frist überschritten, blockiert aber nicht", () => {
    expect(
      ermittleBestaetigungsstatus(
        EVENT,
        { verbindlich: false, abgesagt: false },
        new Date("2026-06-15"),
      ),
    ).toBe("ueberschritten");
  });

  it("entfällt bei abgesagten Buchungen, auch nach der Frist", () => {
    expect(
      ermittleBestaetigungsstatus(
        EVENT,
        { verbindlich: false, abgesagt: true },
        new Date("2026-06-15"),
      ),
    ).toBe("entfaellt");
  });
});

describe("Werte-Prüfungen", () => {
  it("erkennt gültige Buchungsstatus", () => {
    expect(istBuchungsstatus("zugesagt")).toBe(true);
    expect(istBuchungsstatus("vertraglich bestätigt")).toBe(true);
    expect(istBuchungsstatus("storniert")).toBe(false);
  });

  it("erkennt gültige Verbindlichkeitsgründe", () => {
    expect(istVerbindlichkeitsgrund("E-Mail-Zusage")).toBe(true);
    expect(istVerbindlichkeitsgrund("Vertragsunterschrift")).toBe(true);
    expect(istVerbindlichkeitsgrund("telefonisch")).toBe(false);
  });
});
