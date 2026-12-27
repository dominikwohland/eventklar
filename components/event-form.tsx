"use client";

import { startTransition, useActionState } from "react";
import { Plus } from "lucide-react";
import { eventAnlegen, type FormState } from "@/lib/actions";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: FormState = {};

export function EventForm({ kundeId }: { kundeId: number }) {
  const [state, formAction, pending] = useActionState(
    eventAnlegen,
    initialState,
  );

  return (
    <form
      onSubmit={(event) => {
        // Ohne automatisches Zurücksetzen: Bei Fehlern bleiben die Eingaben stehen.
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="space-y-4"
    >
      <input type="hidden" name="kundeId" value={kundeId} />
      <Field label="Bezeichnung" htmlFor="bezeichnung" required>
        <input
          id="bezeichnung"
          name="bezeichnung"
          className={inputClass}
          placeholder="Firmenjubiläum TechCorp"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Eventdatum" htmlFor="eventdatum" required>
          <input
            id="eventdatum"
            name="eventdatum"
            type="date"
            className={inputClass}
          />
        </Field>
        <Field
          label="Gesamtplanbudget"
          htmlFor="gesamtplanbudget"
          required
          hint="In Euro, z. B. 20000 oder 20000,50"
        >
          <input
            id="gesamtplanbudget"
            name="gesamtplanbudget"
            inputMode="decimal"
            className={`${inputClass} tabular-nums`}
            placeholder="20000"
          />
        </Field>
      </div>
      <Field label="Location" htmlFor="locationangabe">
        <input
          id="locationangabe"
          name="locationangabe"
          className={inputClass}
          placeholder="Rooftop-Loft Berlin"
        />
      </Field>
      {state.fehler ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
      <button type="submit" className={buttonClass} disabled={pending}>
        <Plus className="size-4" aria-hidden />
        {pending ? "Speichert…" : "Event anlegen"}
      </button>
    </form>
  );
}
