"use client";

import { startTransition, useActionState, useState } from "react";
import { Save } from "lucide-react";
import { gewerkbudgetSpeichern, type FormState } from "@/lib/actions";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: FormState = {};

type Planansatz = {
  gewerkId: number;
  planbetrag: string;
  planungsnotiz: string;
};

export function GewerkbudgetForm({
  eventId,
  gewerke,
  planansaetze,
}: {
  eventId: number;
  gewerke: { id: number; name: string }[];
  planansaetze: Planansatz[];
}) {
  const [state, formAction, pending] = useActionState(
    gewerkbudgetSpeichern,
    initialState,
  );
  const [gewerkId, setGewerkId] = useState(gewerke[0]?.id);

  if (gewerke.length === 0) {
    return (
      <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-muted">
        Lege zuerst ein Gewerk an, dann kannst du hier einen Planbetrag
        erfassen.
      </p>
    );
  }

  const vorhanden = planansaetze.find((plan) => plan.gewerkId === gewerkId);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="space-y-4"
    >
      <input type="hidden" name="eventId" value={eventId} />
      <Field label="Gewerk" htmlFor="plan-gewerkId" required>
        <select
          id="plan-gewerkId"
          name="gewerkId"
          className={inputClass}
          value={gewerkId}
          onChange={(event) => setGewerkId(Number(event.target.value))}
        >
          {gewerke.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </Field>
      <div key={gewerkId} className="space-y-4">
        <Field
          label="Planbetrag"
          htmlFor="planbetrag"
          required
          hint="In Euro, z. B. 8000"
        >
          <input
            id="planbetrag"
            name="planbetrag"
            inputMode="decimal"
            defaultValue={vorhanden?.planbetrag ?? ""}
            className={`${inputClass} tabular-nums`}
            placeholder="8000"
          />
        </Field>
        <Field label="Planungsnotiz" htmlFor="planungsnotiz">
          <input
            id="planungsnotiz"
            name="planungsnotiz"
            defaultValue={vorhanden?.planungsnotiz ?? ""}
            className={inputClass}
            autoComplete="off"
          />
        </Field>
      </div>
      {state.fehler ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
      <button type="submit" className={buttonClass} disabled={pending}>
        <Save className="size-4" aria-hidden />
        {pending
          ? "Speichert…"
          : vorhanden
            ? "Planbetrag ändern"
            : "Planbetrag speichern"}
      </button>
    </form>
  );
}
