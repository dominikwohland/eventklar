import { describe, expect, it } from "vitest";
import {
  istErfahrungsstatus,
  istKontaktart,
  waehleDienstleister,
  type Dienstleister,
} from "./dienstleister";

function dl(
  name: string,
  erfahrungsstatus: string,
  kontaktart: string,
): Dienstleister {
  return { id: 0, name, kontaktangabe: null, erfahrungsstatus, kontaktart };
}

const stammRegulaer = dl("Blumen Nord", "Stamm", "regulär");
const neuRegulaer = dl("Catering Süd", "Neu", "regulär");
const privatStamm = dl("Floristik Anna", "Stamm", "privat");
const privatNeu = dl("Torten Lisa", "Neu", "privat");

describe("BR1 – Dienstleisterauswahl", () => {
  it("bevorzugt bei Firmenveranstaltungen Stamm vor Neu", () => {
    const { empfehlung } = waehleDienstleister([neuRegulaer, stammRegulaer], {
      anlass: "firma",
    });

    expect(empfehlung?.name).toBe("Blumen Nord");
  });

  it("empfiehlt bei Firmenveranstaltungen keinen privaten Stamm-Kontakt", () => {
    const { empfehlung, sortiert } = waehleDienstleister(
      [privatStamm, neuRegulaer],
      { anlass: "firma" },
    );

    expect(empfehlung?.name).toBe("Catering Süd");
    expect(sortiert.map((d) => d.name)).toEqual([
      "Catering Süd",
      "Floristik Anna",
    ]);
  });

  it("gibt bei Firmenveranstaltungen ohne reguläre Anbieter keine Empfehlung", () => {
    const { empfehlung, sortiert } = waehleDienstleister([privatStamm], {
      anlass: "firma",
      ersatz: true,
    });

    expect(empfehlung).toBeNull();
    expect(sortiert).toHaveLength(1);
  });

  it("stellt bei Hochzeiten private Kontakte vor reguläre", () => {
    const { empfehlung } = waehleDienstleister(
      [stammRegulaer, neuRegulaer, privatNeu],
      { anlass: "hochzeit" },
    );

    expect(empfehlung?.name).toBe("Torten Lisa");
  });

  it("ersetzt private Hochzeitspartner nicht durch günstigere reguläre", () => {
    const { empfehlung } = waehleDienstleister([stammRegulaer, privatStamm], {
      anlass: "hochzeit",
    });

    expect(empfehlung?.kontaktart).toBe("privat");
  });

  it("lässt bei kurzfristigem Ausfall neue Anbieter zu", () => {
    const { sortiert, hinweis } = waehleDienstleister([stammRegulaer, neuRegulaer], {
      anlass: "firma",
      ersatz: true,
    });

    expect(sortiert).toHaveLength(2);
    expect(sortiert.map((d) => d.name)).toContain("Catering Süd");
    expect(hinweis).not.toBeNull();
  });

  it("gibt im Normalfall keinen Ersatz-Hinweis aus", () => {
    const { hinweis } = waehleDienstleister([stammRegulaer], { anlass: "firma" });

    expect(hinweis).toBeNull();
  });

  it("sortiert innerhalb der Gruppe nach Name, wenn Status gleich ist", () => {
    const a = dl("Zebra Events", "Neu", "regulär");
    const b = dl("Alpha Events", "Neu", "regulär");
    const { sortiert } = waehleDienstleister([a, b], { anlass: "firma" });

    expect(sortiert.map((d) => d.name)).toEqual(["Alpha Events", "Zebra Events"]);
  });

  it("gibt ohne Anbieter keine Empfehlung zurück", () => {
    const { empfehlung, sortiert } = waehleDienstleister([], { anlass: "firma" });

    expect(empfehlung).toBeNull();
    expect(sortiert).toEqual([]);
  });
});

describe("Werte-Prüfungen", () => {
  it("erkennt gültige Erfahrungsstatus", () => {
    expect(istErfahrungsstatus("Stamm")).toBe(true);
    expect(istErfahrungsstatus("Neu")).toBe(true);
    expect(istErfahrungsstatus("Alt")).toBe(false);
  });

  it("erkennt gültige Kontaktarten", () => {
    expect(istKontaktart("regulär")).toBe(true);
    expect(istKontaktart("privat")).toBe(true);
    expect(istKontaktart("extern")).toBe(false);
  });
});
