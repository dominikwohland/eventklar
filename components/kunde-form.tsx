"use client";

import { startTransition, useActionState } from "react";
import { Plus } from "lucide-react";
import { kundeAnlegen, type FormState } from "@/lib/actions";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: FormState = {};

export function KundeForm() {
  const [state, formAction, pending] = useActionState(
    kundeAnlegen,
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
      <Field label="Name" htmlFor="name" required>
        <input
          id="name"
          name="name"
          className={inputClass}
          placeholder="Sabine Kleist"
          autoComplete="off"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="E-Mail" htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            className={inputClass}
            placeholder="name@beispiel.de"
          />
        </Field>
        <Field label="Telefon" htmlFor="telefon">
          <input
            id="telefon"
            name="telefon"
            className={inputClass}
            placeholder="030 1234567"
          />
        </Field>
      </div>
      {state.fehler ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
      <button type="submit" className={buttonClass} disabled={pending}>
        <Plus className="size-4" aria-hidden />
        {pending ? "Speichert…" : "Kunde anlegen"}
      </button>
    </form>
  );
}
