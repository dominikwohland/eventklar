"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import { gewerkAnlegen, type FormState } from "@/lib/actions";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: FormState = {};

export function GewerkForm() {
  const [state, formAction, pending] = useActionState(
    gewerkAnlegen,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state !== initialState && !state.fehler) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        // Ohne automatisches Zurücksetzen: Bei Fehlern bleiben die Eingaben stehen.
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="space-y-4"
    >
      <Field label="Bezeichnung" htmlFor="bezeichnung" required>
        <input
          id="bezeichnung"
          name="bezeichnung"
          className={inputClass}
          placeholder="Catering"
          autoComplete="off"
        />
      </Field>
      <Field label="Beschreibung" htmlFor="beschreibung">
        <input
          id="beschreibung"
          name="beschreibung"
          className={inputClass}
          placeholder="Speisen und Getränke"
        />
      </Field>
      {state.fehler ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
      <button type="submit" className={buttonClass} disabled={pending}>
        <Plus className="size-4" aria-hidden />
        {pending ? "Speichert…" : "Gewerk anlegen"}
      </button>
    </form>
  );
}
