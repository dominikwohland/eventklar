"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { buchungAnlegen, type FormState } from "@/lib/actions";
import { BUCHUNGSSTATUS, VERBINDLICHKEITSGRUND } from "@/lib/buchung";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: FormState = {};

type Option = { id: number; name: string };

type Props = {
  eventId: number;
  dienstleister: Option[];
  gewerke: Option[];
};

export function BuchungForm({ eventId, dienstleister, gewerke }: Props) {
  const [state, formAction, pending] = useActionState(
    buchungAnlegen,
    initialState,
  );

  const fehlendeStammdaten = dienstleister.length === 0 || gewerke.length === 0;

  if (fehlendeStammdaten) {
    return (
      <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-muted">
        Für eine Buchung brauchst du mindestens einen Dienstleister und ein
        Gewerk. Lege beides an, dann kannst du hier buchen.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="eventId" value={eventId} />
      <Field label="Dienstleister" htmlFor="dienstleisterId" required>
        <select
          id="dienstleisterId"
          name="dienstleisterId"
          className={inputClass}
          defaultValue={dienstleister[0]?.id}
        >
          {dienstleister.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Gewerk" htmlFor="gewerkId" required>
        <select
          id="gewerkId"
          name="gewerkId"
          className={inputClass}
          defaultValue={gewerke[0]?.id}
        >
          {gewerke.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Vereinbarter Preis"
          htmlFor="vereinbarterPreis"
          required
          hint="In Euro, z. B. 8000"
        >
          <input
            id="vereinbarterPreis"
            name="vereinbarterPreis"
            inputMode="decimal"
            className={`${inputClass} tabular-nums`}
            placeholder="8000"
          />
        </Field>
        <Field label="Zahlungsfrist" htmlFor="zahlungsfrist">
          <input
            id="zahlungsfrist"
            name="zahlungsfrist"
            type="date"
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="Buchungsstatus" htmlFor="buchungsstatus" required>
        <select
          id="buchungsstatus"
          name="buchungsstatus"
          className={inputClass}
          defaultValue="angefragt"
        >
          {BUCHUNGSSTATUS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="Verbindlichkeitsgrund"
        htmlFor="verbindlichkeitsgrund"
        hint="Stamm genügt die E-Mail-Zusage, neue Anbieter brauchen die Vertragsunterschrift."
      >
        <select
          id="verbindlichkeitsgrund"
          name="verbindlichkeitsgrund"
          className={inputClass}
          defaultValue=""
        >
          <option value="">Kein Nachweis</option>
          {VERBINDLICHKEITSGRUND.map((grund) => (
            <option key={grund} value={grund}>
              {grund}
            </option>
          ))}
        </select>
      </Field>
      {state.fehler ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
      <button type="submit" className={buttonClass} disabled={pending}>
        <Plus className="size-4" aria-hidden />
        {pending ? "Speichert…" : "Buchung anlegen"}
      </button>
    </form>
  );
}
