"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import { dienstleisterAnlegen, type FormState } from "@/lib/actions";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: FormState = {};

export function DienstleisterForm() {
  const [state, formAction, pending] = useActionState(
    dienstleisterAnlegen,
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
      <Field label="Name" htmlFor="name" required>
        <input
          id="name"
          name="name"
          className={inputClass}
          placeholder="Blumen Nord"
          autoComplete="off"
        />
      </Field>
      <Field label="Kontakt" htmlFor="kontaktangabe">
        <input
          id="kontaktangabe"
          name="kontaktangabe"
          className={inputClass}
          placeholder="030 1234567 oder name@beispiel.de"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Erfahrungsstatus" htmlFor="erfahrungsstatus" required>
          <select
            id="erfahrungsstatus"
            name="erfahrungsstatus"
            className={inputClass}
            defaultValue="Stamm"
          >
            <option value="Stamm">Stamm</option>
            <option value="Neu">Neu</option>
          </select>
        </Field>
        <Field label="Kontaktart" htmlFor="kontaktart" required>
          <select
            id="kontaktart"
            name="kontaktart"
            className={inputClass}
            defaultValue="regulär"
          >
            <option value="regulär">regulär</option>
            <option value="privat">privat</option>
          </select>
        </Field>
      </div>
      {state.fehler ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
      <button type="submit" className={buttonClass} disabled={pending}>
        <Plus className="size-4" aria-hidden />
        {pending ? "Speichert…" : "Dienstleister anlegen"}
      </button>
    </form>
  );
}
