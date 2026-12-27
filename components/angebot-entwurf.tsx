"use client";

import { useCallback, useState } from "react";
import { Pencil } from "lucide-react";
import {
  AngebotAendernForm,
  AngebotBestaetigenForm,
  type AngebotWerte,
} from "./angebot-form";

/** Aktionen eines Entwurfs: bearbeiten oder bestätigen, nie beides zugleich. */
export function AngebotEntwurf({
  version,
}: {
  version: AngebotWerte & { id: number };
}) {
  const [offen, setOffen] = useState(false);
  const schliessen = useCallback(() => setOffen(false), []);

  return (
    <div className="border-t border-line pt-4">
      {offen ? (
        <AngebotAendernForm version={version} onFertig={schliessen} />
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <AngebotBestaetigenForm id={version.id} />
          <button
            type="button"
            onClick={() => setOffen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted transition-colors hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <Pencil className="size-3.5" aria-hidden />
            Bearbeiten
          </button>
        </div>
      )}
    </div>
  );
}
