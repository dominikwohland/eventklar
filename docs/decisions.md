# Entscheidungen

Kurzes Protokoll der Entscheidungen, die über ein einzelnes Feature hinaus gelten. Format: Datum, was, warum.

| Datum | Was | Warum |
|---|---|---|
| 2026-11-27 | Design-Richtung „ruhig und editorial“ | Sabine arbeitet allein und braucht eine ruhige, gut lesbare Oberfläche. Warmes Stein-Off-White als Grundfläche, Terrakotta (`#b4532a`) als einzige Akzentfarbe für Hauptaktionen und aktive Elemente, Fraunces für Überschriften und Inter für Text. Keine Standard-Indigo- oder Lila-Blau-Verläufe. |
| 2026-11-27 | Beträge als ganze Cent (`Int`) gespeichert | Vermeidet Rundungsfehler bei Geldbeträgen; die Anzeige rechnet in Euro um (`lib/reservation.ts`). |
| 2026-11-27 | Business Rules in reinen Funktionen, Tests mit Vitest | BR2 ist ohne Datenbank prüfbar (`lib/reservation.ts`), dadurch schnelle, stabile Tests. |
| 2026-11-27 | Pflichtfelder mit `*` markiert, Fehler direkt am Feld | Vorgabe aus `AGENTS.md` für Formulare. |
| 2026-11-27 | BR1 als reine Sortier-/Empfehlungslogik, kein Preisvergleich | „Vergleichbarer Preis und vergleichbare Qualität“ ist in der SPEC weich formuliert; F-002 bildet nur die Vorliebe für Stamm bzw. private Kontakte ab. Preis- und Qualitätswerte kommen mit den Buchungen (F-003). |
| 2026-11-27 | Erfahrungsstatus und Kontaktart als Text mit Werte-Prüfung | SQLite kennt keine Enums; die gültigen Werte stehen in `lib/dienstleister.ts` und werden in der Server Action geprüft. |
| 2026-11-27 | F-003: Gewerk und Buchung als eigene Tabellen | B4 verlangt je Buchung genau ein Gewerk; mehrere getrennte Buchungen desselben Anbieters/Events sind erlaubt (M2-F08). Deshalb keine Eindeutigkeitsbedingung auf `(eventId, dienstleisterId)`. |
| 2026-11-27 | F-003: Buchungsstatus und Verbindlichkeitsgrund als Text mit Werte-Prüfung | SQLite kennt keine Enums; gültige Werte stehen in `lib/buchung.ts` (`angefragt`, `zugesagt`, `vertraglich bestätigt`, `abgesagt`; `E-Mail-Zusage`, `Vertragsunterschrift`) und werden in der Server Action geprüft. |
| 2026-11-27 | F-003: Bestätigungsfrist als Hinweis, keine Sperre | BR3 fordert die Drei-Wochen-Frist im Normalfall, W1 erlaubt spätere Ersatzbuchungen. Die Frist wird daher nur als „offen/überschritten“ markiert und blockiert das Anlegen nicht. |
| 2026-11-27 | F-003: Verbindlichkeit nur als reine Funktion | BR3 hängt von Buchungsstatus, Erfahrungsstatus und Nachweis ab und ist ohne Datenbank prüfbar (`lib/buchung.ts`); BR5 ist als Minimum (`ermittleVerbindlicheVersion`) abgebildet, die volle Angebotsverwaltung folgt in F-006. |
| 2026-11-27 | Schemaänderungen nur über `prisma migrate dev`, kein `db push` | In Prisma 7 blockiert `db push` nicht wegen des `migrations/`-Ordners, umgeht aber den Migrationsverlauf (Drift). AGENTS.md schreibt Migrationen vor, deshalb wird ausschließlich `npx prisma migrate dev` verwendet. `db push` nur gegen Wegwerf-Datenbanken. |
| 2026-11-27 | Fehlermeldung `[object Event]` = kaputter `.next`-Cache, kein Code-Fehler | Reacts Dev-Overlay zeigt `[object Event]`, wenn eine Ressource aus `/_next/static/...` mit 404 lädt (DOM-`Event` wird stringifiziert). Lösung: `rm -rf .next` und `npm run dev` neu starten, danach im Browser hart neu laden. Kein Umbau des Setups, keine Codeänderung. |

## Offene Punkte (aus `SPEC.md`)

- Die 30 % Anzahlung werden nicht automatisch berechnet, weil die Bezugsgröße noch offen ist; Sabine trägt die erforderliche Anzahlung selbst ein.
- Netto/Brutto und Währung sind noch nicht geklärt; die App führt Beträge ohne Steuerlogik.
