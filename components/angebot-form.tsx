"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";
import { Check, Plus, Save } from "lucide-react";
import {
  angebotsversionAendern,
  angebotsversionAnlegen,
  angebotsversionBestaetigen,
  type AngebotFormState,
} from "@/lib/actions";
import { formatiereEuro } from "@/lib/reservation";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: AngebotFormState = {};

export type AngebotWerte = { leistungsumfang: string; angebotspreis: string };

const LEERE_WERTE: AngebotWerte = { leistungsumfang: "", angebotspreis: "" };

/** Sendet ohne automatisches Zurücksetzen: Bei Fehlern bleiben die Eingaben stehen. */
function sendeOhneReset(
  event: FormEvent<HTMLFormElement>,
  formAction: (formData: FormData) => void,
) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  startTransition(() => formAction(formData));
}

export function AngebotForm({ eventId }: { eventId: number }) {
  const [state, formAction, pending] = useActionState(
    angebotsversionAnlegen,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.gespeichert) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(event) => sendeOhneReset(event, formAction)}
      className="space-y-4"
    >
      <input type="hidden" name="eventId" value={eventId} />
      <Angebotsfelder idPrefix="angebot-neu" werte={LEERE_WERTE} state={state} />
      <button type="submit" className={buttonClass} disabled={pending}>
        <Plus className="size-4" aria-hidden />
        {pending ? "Speichert…" : "Entwurf anlegen"}
      </button>
    </form>
  );
}

export function AngebotAendernForm({
  version,
  onFertig,
}: {
  version: AngebotWerte & { id: number };
  onFertig: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    angebotsversionAendern,
    initialState,
  );

  useEffect(() => {
    if (state.gespeichert) {
      onFertig();
    }
  }, [state, onFertig]);

  return (
    <form
      noValidate
      onSubmit={(event) => sendeOhneReset(event, formAction)}
      className="space-y-4"
    >
      <input type="hidden" name="angebotsversionId" value={version.id} />
      <Angebotsfelder
        idPrefix={`angebot-${version.id}`}
        werte={version}
        state={state}
      />
      <div className="flex items-center gap-4">
        <button type="submit" className={buttonClass} disabled={pending}>
          <Save className="size-4" aria-hidden />
          {pending ? "Speichert…" : "Änderung speichern"}
        </button>
        <button
          type="button"
          onClick={onFertig}
          className="text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          Abbrechen
        </button>
      </div>
    </form>
  );
}

/** BR5 – Bestätigen macht den Entwurf verbindlich, BR4 – mit Freigabe bei höherem Preis. */
export function AngebotBestaetigenForm({ id }: { id: number }) {
  const [state, formAction, pending] = useActionState(
    angebotsversionBestaetigen,
    initialState,
  );

  return (
    <form
      onSubmit={(event) => sendeOhneReset(event, formAction)}
      className="space-y-3"
    >
      <input type="hidden" name="angebotsversionId" value={id} />
      <div aria-live="polite" className="empty:hidden">
        {state.fehler ? (
          <p className="text-sm text-accent">{state.fehler}</p>
        ) : null}
        {state.freigabe ? (
          <div
            key={state.freigabe.neu}
            className="space-y-3 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200"
          >
            <p className="tabular-nums">
              Noch nicht bestätigt: Der Angebotspreis steigt um{" "}
              <strong>
                {formatiereEuro(state.freigabe.neu - state.freigabe.bisher)}
              </strong>{" "}
              von {formatiereEuro(state.freigabe.bisher)} auf{" "}
              {formatiereEuro(state.freigabe.neu)}.
            </p>
            <input
              type="hidden"
              name="freigabeSumme"
              value={state.freigabe.neu}
            />
            <label className="flex items-start gap-2 font-medium">
              <input
                type="checkbox"
                name="freigabe"
                value="ja"
                required
                className="mt-0.5 size-4 accent-accent"
              />
              Ich gebe den höheren Preis persönlich frei.
            </label>
          </div>
        ) : null}
      </div>
      <button type="submit" className={buttonClass} disabled={pending}>
        <Check className="size-4" aria-hidden />
        {pending ? "Bestätigt…" : "Als bestätigt eintragen"}
      </button>
    </form>
  );
}

function Angebotsfelder({
  idPrefix,
  werte,
  state,
}: {
  idPrefix: string;
  werte: AngebotWerte;
  state: AngebotFormState;
}) {
  const fehlerAn = (feld: AngebotFormState["feld"]) =>
    state.feld === feld ? state.fehler : undefined;

  return (
    <>
      <Field
        label="Leistungsumfang"
        htmlFor={`${idPrefix}-umfang`}
        required
        hint="Was der Kunde bekommt, z. B. Gästezahl, Location und Gewerke"
        error={fehlerAn("leistungsumfang")}
      >
        <textarea
          id={`${idPrefix}-umfang`}
          name="leistungsumfang"
          required
          rows={4}
          defaultValue={werte.leistungsumfang}
          className={inputClass}
        />
      </Field>
      <Field
        label="Angebotspreis"
        htmlFor={`${idPrefix}-preis`}
        required
        hint="Preis für den Kunden in Euro, z. B. 12000"
        error={fehlerAn("angebotspreis")}
      >
        <input
          id={`${idPrefix}-preis`}
          name="angebotspreis"
          inputMode="decimal"
          required
          defaultValue={werte.angebotspreis}
          className={`${inputClass} tabular-nums`}
          placeholder="12000"
        />
      </Field>
      {state.fehler && !state.feld ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
    </>
  );
}
