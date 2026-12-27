"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { istErfahrungsstatus, istKontaktart } from "./dienstleister";
import {
  ermittleVerbindlichkeit,
  istBuchungsstatus,
  istVerbindlichkeitsgrund,
} from "./buchung";
import {
  ermittleVerbindlicheVersion,
  pruefeAngebotsfreigabe,
  pruefeAngebotsversion,
} from "./angebot";
import { pruefeAufgabe } from "./aufgabe";
import { pruefeFreigabe, summeVerbindlich } from "./budget";
import { euroZuCent } from "./reservation";

function text(formData: FormData, feld: string): string {
  return String(formData.get(feld) ?? "").trim();
}

function optional(formData: FormData, feld: string): string | null {
  const wert = text(formData, feld);
  return wert === "" ? null : wert;
}

export type FormState = { fehler?: string };

export async function kundeAnlegen(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = text(formData, "name");
  if (name === "") {
    return { fehler: "Bitte einen Namen angeben." };
  }

  const kunde = await prisma.kunde.create({
    data: {
      name,
      email: optional(formData, "email"),
      telefon: optional(formData, "telefon"),
    },
  });

  revalidatePath("/kunden");
  redirect(`/kunden/${kunde.id}`);
}

export async function eventAnlegen(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const kundeId = Number.parseInt(text(formData, "kundeId"), 10);
  const bezeichnung = text(formData, "bezeichnung");
  const eventdatum = text(formData, "eventdatum");
  const gesamtplanbudget = euroZuCent(text(formData, "gesamtplanbudget"));

  if (!Number.isInteger(kundeId)) {
    return { fehler: "Kein gültiger Kunde." };
  }
  if (bezeichnung === "") {
    return { fehler: "Bitte eine Bezeichnung angeben." };
  }
  if (eventdatum === "") {
    return { fehler: "Bitte ein Eventdatum angeben." };
  }
  if (Number.isNaN(gesamtplanbudget)) {
    return { fehler: "Bitte ein gültiges Budget in Euro angeben." };
  }

  const event = await prisma.event.create({
    data: {
      bezeichnung,
      eventdatum: new Date(`${eventdatum}T00:00:00.000Z`),
      gesamtplanbudget,
      locationangabe: optional(formData, "locationangabe"),
      kundeId,
    },
  });

  revalidatePath("/events");
  revalidatePath(`/kunden/${kundeId}`);
  redirect(`/events/${event.id}`);
}

export async function reservierungsnachweisSpeichern(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const eventId = Number.parseInt(text(formData, "eventId"), 10);
  const erforderlicheAnzahlung = euroZuCent(
    text(formData, "erforderlicheAnzahlung"),
  );
  const eingegangeneAnzahlung = euroZuCent(
    text(formData, "eingegangeneAnzahlung"),
  );
  const unterschrift = text(formData, "kundenunterschriftAm");

  if (!Number.isInteger(eventId)) {
    return { fehler: "Kein gültiges Event." };
  }
  if (Number.isNaN(erforderlicheAnzahlung)) {
    return { fehler: "Bitte eine gültige erforderliche Anzahlung angeben." };
  }
  if (Number.isNaN(eingegangeneAnzahlung)) {
    return { fehler: "Bitte eine gültige eingegangene Anzahlung angeben." };
  }

  const daten = {
    erforderlicheAnzahlung,
    eingegangeneAnzahlung,
    kundenunterschriftAm: unterschrift
      ? new Date(`${unterschrift}T00:00:00.000Z`)
      : null,
  };

  await prisma.reservierungsnachweis.upsert({
    where: { eventId },
    create: { eventId, ...daten },
    update: daten,
  });

  revalidatePath(`/events/${eventId}`);
  return {};
}

export async function dienstleisterAnlegen(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = text(formData, "name");
  const erfahrungsstatus = text(formData, "erfahrungsstatus");
  const kontaktart = text(formData, "kontaktart");

  if (name === "") {
    return { fehler: "Bitte einen Namen angeben." };
  }
  if (!istErfahrungsstatus(erfahrungsstatus)) {
    return { fehler: "Bitte Stamm oder Neu wählen." };
  }
  if (!istKontaktart(kontaktart)) {
    return { fehler: "Bitte regulär oder privat wählen." };
  }

  await prisma.dienstleister.create({
    data: {
      name,
      erfahrungsstatus,
      kontaktart,
      kontaktangabe: optional(formData, "kontaktangabe"),
    },
  });

  revalidatePath("/dienstleister");
  return {};
}

export async function gewerkAnlegen(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const bezeichnung = text(formData, "bezeichnung");
  if (bezeichnung === "") {
    return { fehler: "Bitte eine Bezeichnung angeben." };
  }

  await prisma.gewerk.create({
    data: {
      bezeichnung,
      beschreibung: optional(formData, "beschreibung"),
    },
  });

  revalidatePath("/gewerke");
  return {};
}

/** Offene Freigabe nach BR4: verbindliche Kosten vor und nach dem Speichern. */
export type Freigabe = { bisher: number; neu: number };

export type BuchungFormState = FormState & {
  freigabe?: Freigabe;
  gespeichert?: boolean;
};

type Buchungsangaben = {
  vereinbarterPreis: number;
  buchungsstatus: string;
  verbindlichkeitsgrund: string | null;
  zahlungsfrist: Date | null;
};

function leseBuchungsangaben(
  formData: FormData,
): { fehler: string } | { angaben: Buchungsangaben } {
  const vereinbarterPreis = euroZuCent(text(formData, "vereinbarterPreis"));
  const buchungsstatus = text(formData, "buchungsstatus");
  const verbindlichkeitsgrund = optional(formData, "verbindlichkeitsgrund");
  const zahlungsfrist = text(formData, "zahlungsfrist");

  if (Number.isNaN(vereinbarterPreis)) {
    return { fehler: "Bitte einen gültigen vereinbarten Preis in Euro angeben." };
  }
  if (!istBuchungsstatus(buchungsstatus)) {
    return { fehler: "Bitte einen gültigen Buchungsstatus wählen." };
  }
  if (
    verbindlichkeitsgrund !== null &&
    !istVerbindlichkeitsgrund(verbindlichkeitsgrund)
  ) {
    return { fehler: "Bitte einen gültigen Verbindlichkeitsgrund wählen." };
  }

  return {
    angaben: {
      vereinbarterPreis,
      buchungsstatus,
      verbindlichkeitsgrund,
      zahlungsfrist: zahlungsfrist
        ? new Date(`${zahlungsfrist}T00:00:00.000Z`)
        : null,
    },
  };
}

/** Die Summe, die Sabine im Formular gesehen und per Haken freigegeben hat. */
function leseFreigegebeneSumme(formData: FormData): number | null {
  if (text(formData, "freigabe") !== "ja") {
    return null;
  }
  const summe = Number.parseInt(text(formData, "freigabeSumme"), 10);
  return Number.isInteger(summe) ? summe : null;
}

/**
 * BR4 – Speichert eine neue oder geänderte Buchung. Steigt dadurch die Summe
 * der verbindlichen Buchungen, wird ohne passende Freigabe nichts gespeichert.
 */
async function buchungSpeichern(
  ziel:
    | { art: "neu"; eventId: number; dienstleisterId: number; gewerkId: number }
    | { art: "aendern"; buchungId: number },
  angaben: Buchungsangaben,
  freigegebeneSumme: number | null,
): Promise<BuchungFormState> {
  const ergebnis = await prisma.$transaction(async (tx) => {
    const vorhanden =
      ziel.art === "aendern"
        ? await tx.buchung.findUnique({ where: { id: ziel.buchungId } })
        : null;
    if (ziel.art === "aendern" && !vorhanden) {
      return { fehler: "Diese Buchung gibt es nicht mehr." };
    }
    const zuordnung = ziel.art === "neu" ? ziel : vorhanden!;

    const [dienstleister, buchungen] = await Promise.all([
      tx.dienstleister.findUnique({ where: { id: zuordnung.dienstleisterId } }),
      tx.buchung.findMany({
        where: { eventId: zuordnung.eventId },
        include: { dienstleister: true },
      }),
    ]);
    if (!dienstleister) {
      return { fehler: "Bitte einen Dienstleister wählen." };
    }

    const kosten = buchungen.map((buchung) => ({
      id: buchung.id,
      vereinbarterPreis: buchung.vereinbarterPreis,
      verbindlich: ermittleVerbindlichkeit({
        buchungsstatus: buchung.buchungsstatus,
        erfahrungsstatus: buchung.dienstleister.erfahrungsstatus,
        verbindlichkeitsgrund: buchung.verbindlichkeitsgrund,
      }).verbindlich,
    }));
    const bisher = summeVerbindlich(kosten);
    const neu = summeVerbindlich([
      ...kosten.filter((buchung) => buchung.id !== vorhanden?.id),
      {
        vereinbarterPreis: angaben.vereinbarterPreis,
        verbindlich: ermittleVerbindlichkeit({
          ...angaben,
          erfahrungsstatus: dienstleister.erfahrungsstatus,
        }).verbindlich,
      },
    ]);

    if (!pruefeFreigabe({ bisher, neu, freigegebeneSumme }).erlaubt) {
      return { freigabe: { bisher, neu } };
    }

    if (vorhanden) {
      await tx.buchung.update({ where: { id: vorhanden.id }, data: angaben });
    } else {
      await tx.buchung.create({
        data: {
          eventId: zuordnung.eventId,
          dienstleisterId: zuordnung.dienstleisterId,
          gewerkId: zuordnung.gewerkId,
          ...angaben,
        },
      });
    }
    return { gespeichert: true, eventId: zuordnung.eventId };
  });

  if ("eventId" in ergebnis) {
    revalidatePath(`/events/${ergebnis.eventId}`);
    return { gespeichert: true };
  }
  return ergebnis;
}

export async function buchungAnlegen(
  _state: BuchungFormState,
  formData: FormData,
): Promise<BuchungFormState> {
  const eventId = Number.parseInt(text(formData, "eventId"), 10);
  const dienstleisterId = Number.parseInt(text(formData, "dienstleisterId"), 10);
  const gewerkId = Number.parseInt(text(formData, "gewerkId"), 10);

  if (!Number.isInteger(eventId)) {
    return { fehler: "Kein gültiges Event." };
  }
  if (!Number.isInteger(dienstleisterId)) {
    return { fehler: "Bitte einen Dienstleister wählen." };
  }
  if (!Number.isInteger(gewerkId)) {
    return { fehler: "Bitte ein Gewerk wählen." };
  }
  const eingabe = leseBuchungsangaben(formData);
  if ("fehler" in eingabe) {
    return eingabe;
  }

  return buchungSpeichern(
    { art: "neu", eventId, dienstleisterId, gewerkId },
    eingabe.angaben,
    leseFreigegebeneSumme(formData),
  );
}

export async function buchungAendern(
  _state: BuchungFormState,
  formData: FormData,
): Promise<BuchungFormState> {
  const buchungId = Number.parseInt(text(formData, "buchungId"), 10);
  if (!Number.isInteger(buchungId)) {
    return { fehler: "Keine gültige Buchung." };
  }
  const eingabe = leseBuchungsangaben(formData);
  if ("fehler" in eingabe) {
    return eingabe;
  }

  return buchungSpeichern(
    { art: "aendern", buchungId },
    eingabe.angaben,
    leseFreigegebeneSumme(formData),
  );
}

export async function gewerkbudgetSpeichern(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const eventId = Number.parseInt(text(formData, "eventId"), 10);
  const gewerkId = Number.parseInt(text(formData, "gewerkId"), 10);
  const planbetrag = euroZuCent(text(formData, "planbetrag"));

  if (!Number.isInteger(eventId)) {
    return { fehler: "Kein gültiges Event." };
  }
  if (!Number.isInteger(gewerkId)) {
    return { fehler: "Bitte ein Gewerk wählen." };
  }
  if (Number.isNaN(planbetrag)) {
    return { fehler: "Bitte einen gültigen Planbetrag in Euro angeben." };
  }

  const daten = {
    planbetrag,
    planungsnotiz: optional(formData, "planungsnotiz"),
  };
  await prisma.gewerkbudget.upsert({
    where: { eventId_gewerkId: { eventId, gewerkId } },
    create: { eventId, gewerkId, ...daten },
    update: daten,
  });

  revalidatePath(`/events/${eventId}`);
  return {};
}

export type AufgabeFormState = FormState & {
  feld?: "titel" | "faelligkeit" | "bearbeitungsstatus";
  gespeichert?: boolean;
};

function leseAufgabe(formData: FormData) {
  return pruefeAufgabe({
    titel: text(formData, "titel"),
    faelligkeit: text(formData, "faelligkeit"),
    bearbeitungsstatus: text(formData, "bearbeitungsstatus"),
    zustaendigkeit: text(formData, "zustaendigkeit"),
  });
}

export async function aufgabeAnlegen(
  _state: AufgabeFormState,
  formData: FormData,
): Promise<AufgabeFormState> {
  const eventId = Number.parseInt(text(formData, "eventId"), 10);
  if (
    !Number.isInteger(eventId) ||
    !(await prisma.event.findUnique({ where: { id: eventId } }))
  ) {
    return { fehler: "Kein gültiges Event." };
  }
  const eingabe = leseAufgabe(formData);
  if ("fehler" in eingabe) {
    return eingabe;
  }

  await prisma.aufgabe.create({ data: { eventId, ...eingabe.angaben } });

  revalidatePath(`/events/${eventId}`);
  revalidatePath("/events");
  return { gespeichert: true };
}

export async function aufgabeAendern(
  _state: AufgabeFormState,
  formData: FormData,
): Promise<AufgabeFormState> {
  const id = Number.parseInt(text(formData, "aufgabeId"), 10);
  const aufgabe = Number.isInteger(id)
    ? await prisma.aufgabe.findUnique({ where: { id } })
    : null;
  if (!aufgabe) {
    return { fehler: "Diese Aufgabe gibt es nicht mehr." };
  }
  const eingabe = leseAufgabe(formData);
  if ("fehler" in eingabe) {
    return eingabe;
  }

  await prisma.aufgabe.update({ where: { id }, data: eingabe.angaben });

  revalidatePath(`/events/${aufgabe.eventId}`);
  revalidatePath("/events");
  return { gespeichert: true };
}

export type AngebotFormState = FormState & {
  feld?: "leistungsumfang" | "angebotspreis";
  freigabe?: Freigabe;
  gespeichert?: boolean;
};

function leseAngebotsversion(formData: FormData) {
  return pruefeAngebotsversion({
    leistungsumfang: text(formData, "leistungsumfang"),
    angebotspreis: text(formData, "angebotspreis"),
  });
}

/** Neue Versionen sind immer Entwürfe; verbindlich werden sie erst durch Bestätigen. */
export async function angebotsversionAnlegen(
  _state: AngebotFormState,
  formData: FormData,
): Promise<AngebotFormState> {
  const eventId = Number.parseInt(text(formData, "eventId"), 10);
  if (
    !Number.isInteger(eventId) ||
    !(await prisma.event.findUnique({ where: { id: eventId } }))
  ) {
    return { fehler: "Kein gültiges Event." };
  }
  const eingabe = leseAngebotsversion(formData);
  if ("fehler" in eingabe) {
    return eingabe;
  }

  await prisma.$transaction(async (tx) => {
    const letzte = await tx.angebotsversion.aggregate({
      where: { eventId },
      _max: { versionsnummer: true },
    });
    await tx.angebotsversion.create({
      data: {
        eventId,
        versionsnummer: (letzte._max.versionsnummer ?? 0) + 1,
        ...eingabe.angaben,
      },
    });
  });

  revalidatePath(`/events/${eventId}`);
  return { gespeichert: true };
}

/** Nur Entwürfe sind änderbar; bestätigte Versionen bleiben, wie sie bestätigt wurden. */
export async function angebotsversionAendern(
  _state: AngebotFormState,
  formData: FormData,
): Promise<AngebotFormState> {
  const id = Number.parseInt(text(formData, "angebotsversionId"), 10);
  const version = Number.isInteger(id)
    ? await prisma.angebotsversion.findUnique({ where: { id } })
    : null;
  if (!version) {
    return { fehler: "Diese Angebotsversion gibt es nicht mehr." };
  }
  const eingabe = leseAngebotsversion(formData);
  if ("fehler" in eingabe) {
    return eingabe;
  }

  const { count } = await prisma.angebotsversion.updateMany({
    where: { id, bestaetigtAm: null },
    data: eingabe.angaben,
  });
  if (count === 0) {
    return {
      fehler:
        "Diese Version ist schon bestätigt. Lege für Änderungen eine neue Version an.",
    };
  }

  revalidatePath(`/events/${version.eventId}`);
  return { gespeichert: true };
}

/**
 * BR5 – Macht einen Entwurf zur verbindlichen Version. BR4 – Ist er teurer als
 * die bisher verbindliche Version, wird ohne passende Freigabe nichts gespeichert.
 */
export async function angebotsversionBestaetigen(
  _state: AngebotFormState,
  formData: FormData,
): Promise<AngebotFormState> {
  const id = Number.parseInt(text(formData, "angebotsversionId"), 10);
  if (!Number.isInteger(id)) {
    return { fehler: "Keine gültige Angebotsversion." };
  }

  const ergebnis = await prisma.$transaction(async (tx) => {
    const version = await tx.angebotsversion.findUnique({ where: { id } });
    if (!version) {
      return { fehler: "Diese Angebotsversion gibt es nicht mehr." };
    }
    if (version.bestaetigtAm !== null) {
      return { fehler: "Diese Version ist schon bestätigt." };
    }

    const verbindlich = ermittleVerbindlicheVersion(
      await tx.angebotsversion.findMany({
        where: { eventId: version.eventId },
      }),
    );
    const { erlaubt } = pruefeAngebotsfreigabe({
      bisher: verbindlich?.angebotspreis ?? null,
      neu: version.angebotspreis,
      freigegebenerPreis: leseFreigegebeneSumme(formData),
    });
    if (verbindlich && !erlaubt) {
      return {
        freigabe: {
          bisher: verbindlich.angebotspreis,
          neu: version.angebotspreis,
        },
      };
    }

    await tx.angebotsversion.update({
      where: { id },
      data: { bestaetigtAm: new Date() },
    });
    return { eventId: version.eventId };
  });

  if ("eventId" in ergebnis) {
    revalidatePath(`/events/${ergebnis.eventId}`);
    return { gespeichert: true };
  }
  return ergebnis;
}
