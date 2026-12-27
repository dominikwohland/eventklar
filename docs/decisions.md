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
| 2026-12-27 | F-004: Führende Kostensumme = nur verbindliche Buchungen | Modellierungsannahme aus der SPEC, von Sabine noch nicht bestätigt. Anfragen und unverbindliche Zusagen stehen getrennt daneben. Abgesagte Buchungen zählen mit 0 Euro; Stornokosten werden nicht erfasst, weil ihre Behandlung offen ist. |
| 2026-12-27 | F-004: Freigabe (BR4) als Pflicht-Haken beim Speichern, nicht gespeichert | Steigt die verbindliche Summe durch eine neue oder geänderte Buchung, speichert der Server erst, wenn genau die angezeigte neue Summe freigegeben ist. Ein Freigabedatum würde das Datenmodell der SPEC erweitern; V1 ist ohnehin Sabines alleiniges Arbeitsmittel. |
| 2026-12-27 | F-004: Budgetüberschreitung nur als Hinweis | Laut SPEC begründen auch 130 % keine automatische Sperre, und 85 % sind kein vereinbarter Warnwert. Markiert wird daher erst oberhalb von 100 %. |
| 2026-12-27 | F-004: Höchstens ein Planbetrag je Event und Gewerk | Modellierungsannahme aus der SPEC, in der Datenbank als Eindeutigkeitsbedingung auf `(eventId, gewerkId)`. |
| 2026-12-27 | F-004: Buchungen sind änderbar (Preis, Zahlungsfrist, Status, Nachweis) | Ohne Ändern könnte aus „angefragt“ nie „zugesagt“ werden, und preissteigernde Änderungen (BR4) wären nicht abbildbar. |
| 2026-12-27 | Euro-Eingaben nur in deutscher Schreibweise | „1500.50“ wurde bisher als 150.050 Euro gelesen. Mehrdeutige Eingaben werden jetzt mit einer Fehlermeldung abgelehnt; gilt für alle Betragsfelder. |
| 2026-12-27 | F-001: Anzahlung gilt nur mit gefordertem Betrag über 0 als eingegangen | Bei 0 Euro oder fehlendem Nachweis galt die Anzahlung bisher als eingegangen; mit Unterschrift wäre das Event ohne Zahlung verbindlich reserviert gewesen. Das widerspricht BR2. |
| 2026-12-27 | F-005: Status offen, in Bearbeitung, blockiert, erledigt | Modellierungsannahme aus der SPEC, von Sabine noch nicht bestätigt. Als Text mit Werte-Prüfung (`lib/aufgabe.ts`) wie bei den Buchungen. |
| 2026-12-27 | F-005: Titel und Fälligkeit sind Pflicht, Zuständigkeit ist freiwilliger Freitext | Annahme, die Pflichtangaben sind in der SPEC offen. Ohne Fälligkeit ließe sich keine Überfälligkeit erkennen; wer zuständig ist, steht beim Anlegen oft noch nicht fest. |
| 2026-12-27 | F-005: Überfälligkeit wird abgeleitet, nicht gespeichert | Folgt der SPEC. Überfällig ist eine nicht erledigte Aufgabe ab dem Tag nach der Fälligkeit (Annahme), gerechnet nach deutschem Kalendertag. |
| 2026-12-27 | F-005: Keine Erinnerungen und kein Löschen | Beides ist nicht gefordert; ob Erinnerungen gebraucht werden, ist in der SPEC offen. |
| 2026-12-27 | Start ohne `.env`: Standardpfad der Datenbank auch in `prisma.config.ts` | Ein frischer Klon scheiterte an der Migration, weil `DATABASE_URL` nur in der nicht eingecheckten `.env` stand. Der Pfad ist kein Geheimnis und stand als Standard schon in `lib/prisma.ts`. |
| 2026-12-27 | Erststart mit `prisma migrate deploy` statt `migrate dev` | `deploy` wendet nur die eingecheckten Migrationen an und stellt keine Rückfragen. Für Schemaänderungen bleibt es bei `migrate dev`. |
| 2026-12-27 | F-006: Angebotsversionen gehören zum Event, nicht zur Buchung | BR5 betrifft das Kundenangebot (M1-F07, M1-F08); so steht es auch in einer früheren Fassung der Spec. Der Backlog nannte bisher die Buchung und ist angepasst. Die Tabelle ergänzt den V1-Kern der SPEC um das dort für V2 vorgesehene Thema. |
| 2026-12-27 | F-006: Die verbindliche Version wird aus dem Bestätigungszeitpunkt abgeleitet | Es gilt die zuletzt bestätigte Version (BR5). Die Vorstufe aus F-003 sortierte nach Erstelldatum und wurde nirgends in der App benutzt; sie ist ersetzt. |
| 2026-12-27 | F-006: Bestätigte Versionen sind gesperrt, ein Nachtrag ist eine neue Version | Annahme, von Sabine nicht bestätigt. So bleibt nachvollziehbar, was der Kunde bestätigt hat. |
| 2026-12-27 | F-006: Freigabe (BR4), wenn eine neue Version teurer ist als die bisher verbindliche | Die SPEC verlangt die Freigabe auch bei preissteigernden Angebotsänderungen. Annahme: Die erste bestätigte Version braucht keine, weil es noch keinen Vergleichspreis gibt. |
| 2026-12-27 | F-006: Angebotspreis und Buchungskosten bleiben getrennt | Kundenpreis und interne Kosten sind laut SPEC nicht automatisch identisch. Ein bestätigtes Angebot macht das Event auch nicht verbindlich reserviert (BR2). |
| 2026-12-27 | F-006: Leistungsumfang als Freitext, kein Löschen, keine Verträge oder PDFs | Annahme: Für BR5 genügen Umfang, Preis und Bestätigung. Kosten je Gewerk führt bereits das Budget. |
| 2026-12-27 | F-002: Bei Firmenveranstaltungen werden private Kontakte nie empfohlen | BR1 nennt dafür die reguläre Liste. Bisher konnte ein privater Stamm-Kontakt auf Platz 1 stehen. Private Kontakte bleiben am Ende der Liste sichtbar, weil die Seite zugleich das Verzeichnis aller Anbieter ist. |
| 2026-12-27 | F-002: Schalter „Kurzfristiger Ersatz“ in der Auswahlhilfe | Der Hinweis, dass bei Ausfall auch neue Anbieter erlaubt sind (BR1), war im Code vorbereitet, aber nicht erreichbar. Die Reihenfolge bleibt gleich: Stamm vor Neu. |
| 2026-12-27 | F-003: Für abgesagte Buchungen entfällt die Bestätigungsfrist | Eine abgesagte Buchung ist laut SPEC nicht aktiv, ein Fristhinweis wäre irreführend. |
| 2026-12-27 | F-001 bis F-003: Formulare für Kunde, Event, Reservierungsnachweis, Dienstleister und Gewerk behalten die Eingaben bei Fehlern | Bisher verwarf jede Fehlermeldung alle Eingaben. |

## Offene Punkte (aus `SPEC.md`)

- Die 30 % Anzahlung werden nicht automatisch berechnet, weil die Bezugsgröße noch offen ist; Sabine trägt die erforderliche Anzahlung selbst ein.
- Netto/Brutto und Währung sind noch nicht geklärt; die App führt Beträge ohne Steuerlogik.
- Welche Buchungen zur Kostensumme zählen und wie Stornokosten behandelt werden, ist noch mit Sabine abzustimmen (siehe Annahmen zu F-004).
- Welche Aufgabenstatus, Pflichtangaben und Erinnerungen Sabine braucht, ist noch offen (siehe Annahmen zu F-005).
