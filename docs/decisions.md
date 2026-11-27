# Entscheidungen

Kurzes Protokoll der Entscheidungen, die über ein einzelnes Feature hinaus gelten. Format: Datum, was, warum.

| Datum | Was | Warum |
|---|---|---|
| 2026-11-27 | Design-Richtung „ruhig und editorial“ | Sabine arbeitet allein und braucht eine ruhige, gut lesbare Oberfläche. Warmes Stein-Off-White als Grundfläche, Terrakotta (`#b4532a`) als einzige Akzentfarbe für Hauptaktionen und aktive Elemente, Fraunces für Überschriften und Inter für Text. Keine Standard-Indigo- oder Lila-Blau-Verläufe. |
| 2026-11-27 | Beträge als ganze Cent (`Int`) gespeichert | Vermeidet Rundungsfehler bei Geldbeträgen; die Anzeige rechnet in Euro um (`lib/reservation.ts`). |
| 2026-11-27 | Business Rules in reinen Funktionen, Tests mit Vitest | BR2 ist ohne Datenbank prüfbar (`lib/reservation.ts`), dadurch schnelle, stabile Tests. |
| 2026-11-27 | Pflichtfelder mit `*` markiert, Fehler direkt am Feld | Vorgabe aus `AGENTS.md` für Formulare. |

## Offene Punkte (aus `SPEC.md`)

- Die 30 % Anzahlung werden nicht automatisch berechnet, weil die Bezugsgröße noch offen ist; Sabine trägt die erforderliche Anzahlung selbst ein.
- Netto/Brutto und Währung sind noch nicht geklärt; die App führt Beträge ohne Steuerlogik.
