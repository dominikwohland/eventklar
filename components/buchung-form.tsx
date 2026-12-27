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
  buchungAendern,
  buchungAnlegen,
  type BuchungFormState,
  type Freigabe,
} from "@/lib/actions";
import { BUCHUNGSSTATUS, VERBINDLICHKEITSGRUND } from "@/lib/buchung";
import { formatiereEuro } from "@/lib/reservation";
import { buttonClass, Field, inputClass } from "./ui";

const initialState: BuchungFormState = {};

type Option = { id: number; name: string };

export type BuchungWerte = {
  vereinbarterPreis: string;
  zahlungsfrist: string;
  buchungsstatus: string;
  verbindlichkeitsgrund: string;
};

const LEERE_WERTE: BuchungWerte = {
  vereinbarterPreis: "",
  zahlungsfrist: "",
  buchungsstatus: "angefragt",
  verbindlichkeitsgrund: "",
};

/**
 * Sendet ohne automatisches Zurücksetzen: Bei einem Fehler oder einer offenen
 * Freigabe (BR4) bleiben die Eingaben im Formular stehen.
 */
function sendeOhneReset(
  event: FormEvent<HTMLFormElement>,
  formAction: (formData: FormData) => void,
) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  startTransition(() => formAction(formData));
}

export function BuchungForm({
  eventId,
  dienstleister,
  gewerke,
}: {
  eventId: number;
  dienstleister: Option[];
  gewerke: Option[];
}) {
  const [state, formAction, pending] = useActionState(
    buchungAnlegen,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.gespeichert) {
      formRef.current?.reset();
    }
  }, [state]);

  if (dienstleister.length === 0 || gewerke.length === 0) {
    return (
      <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-muted">
        Für eine Buchung brauchst du mindestens einen Dienstleister und ein
        Gewerk. Lege beides an, dann kannst du hier buchen.
      </p>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={(event) => sendeOhneReset(event, formAction)}
      className="space-y-4"
    >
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
      <Buchungsfelder idPrefix="neu" werte={LEERE_WERTE} />
      <Rueckmeldung state={state} />
      <button type="submit" className={buttonClass} disabled={pending}>
        <Plus className="size-4" aria-hidden />
        {pending ? "Speichert…" : "Buchung anlegen"}
      </button>
    </form>
  );
}

export function BuchungAendernForm({
  buchung,
  onFertig,
}: {
  buchung: BuchungWerte & { id: number };
  onFertig: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    buchungAendern,
    initialState,
  );

  useEffect(() => {
    if (state.gespeichert) {
      onFertig();
    }
  }, [state, onFertig]);

  return (
    <form
      onSubmit={(event) => sendeOhneReset(event, formAction)}
      className="space-y-4"
    >
      <input type="hidden" name="buchungId" value={buchung.id} />
      <Buchungsfelder idPrefix={`buchung-${buchung.id}`} werte={buchung} />
      <Rueckmeldung state={state} />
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

function Buchungsfelder({
  idPrefix,
  werte,
}: {
  idPrefix: string;
  werte: BuchungWerte;
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Vereinbarter Preis"
          htmlFor={`${idPrefix}-preis`}
          required
          hint="In Euro, z. B. 8000"
        >
          <input
            id={`${idPrefix}-preis`}
            name="vereinbarterPreis"
            inputMode="decimal"
            defaultValue={werte.vereinbarterPreis}
            className={`${inputClass} tabular-nums`}
            placeholder="8000"
          />
        </Field>
        <Field label="Zahlungsfrist" htmlFor={`${idPrefix}-zahlungsfrist`}>
          <input
            id={`${idPrefix}-zahlungsfrist`}
            name="zahlungsfrist"
            type="date"
            defaultValue={werte.zahlungsfrist}
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="Buchungsstatus" htmlFor={`${idPrefix}-status`} required>
        <select
          id={`${idPrefix}-status`}
          name="buchungsstatus"
          className={inputClass}
          defaultValue={werte.buchungsstatus}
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
        htmlFor={`${idPrefix}-grund`}
        hint="Stamm genügt die E-Mail-Zusage, neue Anbieter brauchen die Vertragsunterschrift."
      >
        <select
          id={`${idPrefix}-grund`}
          name="verbindlichkeitsgrund"
          className={inputClass}
          defaultValue={werte.verbindlichkeitsgrund}
        >
          <option value="">Kein Nachweis</option>
          {VERBINDLICHKEITSGRUND.map((grund) => (
            <option key={grund} value={grund}>
              {grund}
            </option>
          ))}
        </select>
      </Field>
    </>
  );
}

function Rueckmeldung({ state }: { state: BuchungFormState }) {
  return (
    <div aria-live="polite" className="empty:hidden">
      {state.fehler ? (
        <p className="text-sm text-accent">{state.fehler}</p>
      ) : null}
      {state.freigabe ? (
        <FreigabeHinweis key={state.freigabe.neu} freigabe={state.freigabe} />
      ) : null}
    </div>
  );
}

/** BR4 – Sabine gibt genau die angezeigte neue Summe frei. */
function FreigabeHinweis({ freigabe }: { freigabe: Freigabe }) {
  return (
    <div className="space-y-3 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
      <p className="tabular-nums">
        Noch nicht gespeichert: Die verbindlichen Kosten steigen um{" "}
        <strong>{formatiereEuro(freigabe.neu - freigabe.bisher)}</strong> von{" "}
        {formatiereEuro(freigabe.bisher)} auf {formatiereEuro(freigabe.neu)}.
      </p>
      <input type="hidden" name="freigabeSumme" value={freigabe.neu} />
      <label className="flex items-start gap-2 font-medium">
        <input
          type="checkbox"
          name="freigabe"
          value="ja"
          required
          className="mt-0.5 size-4 accent-accent"
        />
        Ich gebe die Mehrkosten persönlich frei.
      </label>
    </div>
  );
}
