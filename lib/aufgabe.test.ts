import { describe, expect, it } from "vitest";
import {
  istUeberfaellig,
  pruefeAufgabe,
  sortiereAufgaben,
  zaehleAufgaben,
} from "./aufgabe";

const tag = (datum: string) => new Date(`${datum}T00:00:00.000Z`);
const aufgabe = (faelligkeit: string, bearbeitungsstatus = "offen") => ({
  faelligkeit: tag(faelligkeit),
  bearbeitungsstatus,
});

describe("Überfälligkeit", () => {
  const heute = new Date("2026-06-20T12:00:00.000Z");

  it("ist am Fälligkeitstag selbst noch nicht überfällig", () => {
    expect(istUeberfaellig(aufgabe("2026-06-20"), heute)).toBe(false);
  });

  it.each(["offen", "in Bearbeitung", "blockiert"])(
    "ist am Tag danach mit Status „%s“ überfällig",
    (status) => {
      expect(istUeberfaellig(aufgabe("2026-06-19", status), heute)).toBe(true);
    },
  );

  it("ist erledigt nie überfällig", () => {
    expect(istUeberfaellig(aufgabe("2026-01-01", "erledigt"), heute)).toBe(
      false,
    );
  });

  it("wechselt um Mitternacht deutscher Zeit, nicht um Mitternacht UTC", () => {
    const faelligAm20 = aufgabe("2026-06-20");
    expect(
      istUeberfaellig(faelligAm20, new Date("2026-06-20T21:59:00.000Z")),
    ).toBe(false);
    expect(
      istUeberfaellig(faelligAm20, new Date("2026-06-20T22:00:00.000Z")),
    ).toBe(true);
  });
});

describe("Aufgabenliste", () => {
  const erledigt = aufgabe("2026-01-01", "erledigt");
  const spaeter = aufgabe("2026-08-01");
  const frueher = aufgabe("2026-06-01", "blockiert");

  it("sortiert nach Fälligkeit und stellt erledigte ans Ende", () => {
    expect(sortiereAufgaben([erledigt, spaeter, frueher])).toEqual([
      frueher,
      spaeter,
      erledigt,
    ]);
  });

  it("zählt offene und überfällige Aufgaben ohne erledigte", () => {
    expect(
      zaehleAufgaben([erledigt, spaeter, frueher], tag("2026-06-20")),
    ).toEqual({ offen: 2, ueberfaellig: 1 });
  });
});

describe("Aufgabe prüfen", () => {
  const eingabe = {
    titel: " Location begehen ",
    faelligkeit: "2026-06-20",
    bearbeitungsstatus: "offen",
    zustaendigkeit: "",
  };

  it("übernimmt gültige Angaben auch ohne Zuständigkeit", () => {
    expect(pruefeAufgabe(eingabe)).toEqual({
      angaben: {
        titel: "Location begehen",
        faelligkeit: tag("2026-06-20"),
        bearbeitungsstatus: "offen",
        zustaendigkeit: null,
      },
    });
  });

  it.each([
    ["titel", "  "],
    ["faelligkeit", ""],
    ["faelligkeit", "2026-02-31"],
    ["bearbeitungsstatus", "vergessen"],
  ])("lehnt %s = „%s“ ab", (feld, wert) => {
    expect(pruefeAufgabe({ ...eingabe, [feld]: wert })).toMatchObject({ feld });
  });
});
