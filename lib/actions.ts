"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { istErfahrungsstatus, istKontaktart } from "./dienstleister";

/** Wandelt eine Euro-Eingabe wie "1.500,50" in ganze Cent um. */
function euroZuCent(eingabe: string): number {
  const normalisiert = eingabe
    .trim()
    .replace(/\./g, "")
    .replace(",", ".");
  const euro = Number.parseFloat(normalisiert);
  if (!Number.isFinite(euro) || euro < 0) {
    return Number.NaN;
  }
  return Math.round(euro * 100);
}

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
