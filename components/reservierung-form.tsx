"use client";

import { startTransition, useActionState } from "react";
import { Save } from "lucide-react";
import {
  reservierungsnachweisSpeichern,
  type FormState,
} from "@/lib/actions";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: FormState = {};

type Props = {
  eventId: number;
  defaultValues: {
    kundenunterschriftAm: string;
    erforderlicheAnzahlung: string;
    eingegangeneAnzahlung: string;
  };
};

export function ReservierungForm({ eventId, defaultValues }: Props) {
  const [state, formAction, pending] = useActionState(
    reservierungsnachweisSpeichern,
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
      <input type="hidden" name="eventId" value={eventId} />
      <Field
        label="Kundenunterschrift am"
        htmlFor="kundenunterschriftAm"
        hint="Ohne Unterschrift wird nicht verbindlich reserviert."
      >
        <input
          id="kundenunterschriftAm"
          name="kundenunterschriftAm"
          type="date"
          defaultValue={defaultValues.kundenunterschriftAm}
          className={inputClass}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Erforderliche Anzahlung"
          htmlFor="erforderlicheAnzahlung"
          required
          hint="In Euro, z. B. 6000"
        >
          <input
            id="erforderlicheAnzahlung"
            name="erforderlicheAnzahlung"
            inputMode="decimal"
            defaultValue={defaultValues.erforderlicheAnzahlung}
            className={`${inputClass} tabular-nums`}
            placeholder="6000"
          />
        </Field>
        <Field
          label="Eingegangene Anzahlung"
          htmlFor="eingegangeneAnzahlung"
          required
          hint="In Euro, z. B. 6000"
        >
          <input
            id="eingegangeneAnzahlung"
            name="eingegangeneAnzahlung"
            inputMode="decimal"
            defaultValue={defaultValues.eingegangeneAnzahlung}
            className={`${inputClass} tabular-nums`}
            placeholder="0"
          />
        </Field>
      </div>
      {state.fehler ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
      <button type="submit" className={buttonClass} disabled={pending}>
        <Save className="size-4" aria-hidden />
        {pending ? "Speichert…" : "Reservierung speichern"}
      </button>
    </form>
  );
}
