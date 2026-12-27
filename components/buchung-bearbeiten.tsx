"use client";

import { useCallback, useState } from "react";
import { Pencil } from "lucide-react";
import { BuchungAendernForm, type BuchungWerte } from "./buchung-form";

export function BuchungBearbeiten({
  buchung,
}: {
  buchung: BuchungWerte & { id: number };
}) {
  const [offen, setOffen] = useState(false);
  const schliessen = useCallback(() => setOffen(false), []);

  if (!offen) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOffen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted transition-colors hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <Pencil className="size-3.5" aria-hidden />
          Bearbeiten
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-line pt-4">
      <BuchungAendernForm buchung={buchung} onFertig={schliessen} />
    </div>
  );
}
