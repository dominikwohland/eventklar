"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";
import { Plus, Save } from "lucide-react";
import {
  aufgabeAendern,
  aufgabeAnlegen,
  type AufgabeFormState,
} from "@/lib/actions";
import { BEARBEITUNGSSTATUS } from "@/lib/aufgabe";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: AufgabeFormState = {};

export type AufgabeWerte = {
  titel: string;
  faelligkeit: string;
  zustaendigkeit: string;
  bearbeitungsstatus: string;
};

const LEERE_WERTE: AufgabeWerte = {
  titel: "",
  faelligkeit: "",
  zustaendigkeit: "",
  bearbeitungsstatus: "offen",
};

/** Sendet ohne automatisches Zurücksetzen: Bei Fehlern bleiben die Eingaben stehen. */
function sendeOhneReset(
  event: FormEvent<HTMLFormElement>,
  formAction: (formData: FormData) => void,
) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  startTransition(() => formAction(formData));
}

export function AufgabeForm({ eventId }: { eventId: number }) {
  const [state, formAction, pending] = useActionState(
    aufgabeAnlegen,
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
      <Aufgabenfelder
        idPrefix="aufgabe-neu"
        werte={LEERE_WERTE}
        state={state}
      />
      <button type="submit" className={buttonClass} disabled={pending}>
        <Plus className="size-4" aria-hidden />
        {pending ? "Speichert…" : "Aufgabe anlegen"}
      </button>
    </form>
  );
}

export function AufgabeAendernForm({
  aufgabe,
  onFertig,
}: {
  aufgabe: AufgabeWerte & { id: number };
  onFertig: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    aufgabeAendern,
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
      <input type="hidden" name="aufgabeId" value={aufgabe.id} />
      <Aufgabenfelder
        idPrefix={`aufgabe-${aufgabe.id}`}
        werte={aufgabe}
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

function Aufgabenfelder({
  idPrefix,
  werte,
  state,
}: {
  idPrefix: string;
  werte: AufgabeWerte;
  state: AufgabeFormState;
}) {
  const fehlerAn = (feld: AufgabeFormState["feld"]) =>
    state.feld === feld ? state.fehler : undefined;

  return (
    <>
      <Field
        label="Titel"
        htmlFor={`${idPrefix}-titel`}
        required
        error={fehlerAn("titel")}
      >
        <input
          id={`${idPrefix}-titel`}
          name="titel"
          required
          defaultValue={werte.titel}
          className={inputClass}
          placeholder="Location-Begehung"
          autoComplete="off"
        />
      </Field>
      <Field
        label="Fälligkeit"
        htmlFor={`${idPrefix}-faelligkeit`}
        required
        error={fehlerAn("faelligkeit")}
      >
        <input
          id={`${idPrefix}-faelligkeit`}
          name="faelligkeit"
          type="date"
          required
          defaultValue={werte.faelligkeit}
          className={inputClass}
        />
      </Field>
      <Field label="Zuständigkeit" htmlFor={`${idPrefix}-zustaendigkeit`}>
        <input
          id={`${idPrefix}-zustaendigkeit`}
          name="zustaendigkeit"
          defaultValue={werte.zustaendigkeit}
          className={inputClass}
          autoComplete="off"
        />
      </Field>
      <Field
        label="Bearbeitungsstatus"
        htmlFor={`${idPrefix}-status`}
        required
        error={fehlerAn("bearbeitungsstatus")}
      >
        <select
          id={`${idPrefix}-status`}
          name="bearbeitungsstatus"
          className={inputClass}
          defaultValue={werte.bearbeitungsstatus}
        >
          {BEARBEITUNGSSTATUS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </Field>
      {state.fehler && !state.feld ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
    </>
  );
}
