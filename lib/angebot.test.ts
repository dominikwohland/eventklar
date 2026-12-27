import { describe, expect, it } from "vitest";
import {
  ermittleVerbindlicheVersion,
  pruefeAngebotsfreigabe,
  pruefeAngebotsversion,
} from "./angebot";

const version = (versionsnummer: number, bestaetigtAm: string | null) => ({
  versionsnummer,
  bestaetigtAm: bestaetigtAm ? new Date(bestaetigtAm) : null,
});

describe("BR5 – Angebotsversion", () => {
  it("wählt die zuletzt bestätigte Version", () => {
    expect(
      ermittleVerbindlicheVersion([
        version(1, "2026-01-01"),
        version(2, "2026-02-01"),
      ])?.versionsnummer,
    ).toBe(2);
  });

  it("ersetzt die bestätigte Version nicht durch einen neueren Entwurf", () => {
    expect(
      ermittleVerbindlicheVersion([version(1, "2026-01-01"), version(2, null)])
        ?.versionsnummer,
    ).toBe(1);
  });

  it("richtet sich nach der Bestätigung, nicht nach der Versionsnummer", () => {
    expect(
      ermittleVerbindlicheVersion([
        version(3, "2026-02-01"),
        version(2, "2026-03-01"),
      ])?.versionsnummer,
    ).toBe(2);
  });

  it("nimmt bei gleichem Zeitpunkt die höhere Versionsnummer", () => {
    expect(
      ermittleVerbindlicheVersion([
        version(2, "2026-01-01"),
        version(1, "2026-01-01"),
      ])?.versionsnummer,
    ).toBe(2);
  });

  it("kennt ohne Bestätigung keine verbindliche Version", () => {
    expect(ermittleVerbindlicheVersion([version(1, null)])).toBeNull();
    expect(ermittleVerbindlicheVersion([])).toBeNull();
  });
});

describe("BR4 – Freigabe bei Angebotsänderungen", () => {
  it("verlangt bei einem höheren Preis eine Freigabe", () => {
    expect(
      pruefeAngebotsfreigabe({
        bisher: 1000000,
        neu: 1200000,
        freigegebenerPreis: null,
      }),
    ).toEqual({ noetig: true, erlaubt: false });
  });

  it("akzeptiert nur die Freigabe für genau den neuen Preis", () => {
    const preise = { bisher: 1000000, neu: 1200000 };
    expect(
      pruefeAngebotsfreigabe({ ...preise, freigegebenerPreis: 1200000 }).erlaubt,
    ).toBe(true);
    expect(
      pruefeAngebotsfreigabe({ ...preise, freigegebenerPreis: 1100000 }).erlaubt,
    ).toBe(false);
  });

  it("braucht bei gleichem oder niedrigerem Preis keine Freigabe", () => {
    for (const neu of [1000000, 900000]) {
      expect(
        pruefeAngebotsfreigabe({
          bisher: 1000000,
          neu,
          freigegebenerPreis: null,
        }),
      ).toEqual({ noetig: false, erlaubt: true });
    }
  });

  it("braucht für die erste bestätigte Version keine Freigabe", () => {
    expect(
      pruefeAngebotsfreigabe({
        bisher: null,
        neu: 1000000,
        freigegebenerPreis: null,
      }).noetig,
    ).toBe(false);
  });
});

describe("Angaben einer Angebotsversion", () => {
  it("übernimmt gültige Angaben in Cent", () => {
    expect(
      pruefeAngebotsversion({
        leistungsumfang: " 80 Gäste ",
        angebotspreis: "12.500,50",
      }),
    ).toEqual({
      angaben: { leistungsumfang: "80 Gäste", angebotspreis: 1250050 },
    });
  });

  it("meldet fehlenden Umfang und ungültigen Preis am Feld", () => {
    expect(
      pruefeAngebotsversion({ leistungsumfang: " ", angebotspreis: "100" }),
    ).toMatchObject({ feld: "leistungsumfang" });
    expect(
      pruefeAngebotsversion({ leistungsumfang: "A", angebotspreis: "" }),
    ).toMatchObject({ feld: "angebotspreis" });
  });
});
