# Eventklar

Web-App für das Eventplanungsbüro Kleist Events (Kundin: Sabine Kleist, im Kurs von einer KI gespielt). Eventklar führt Kunden, Events, Dienstleisterbuchungen, Budgets und Aufgaben zusammen, die bisher auf Excel, Outlook, E-Mails und ein Notizbuch verteilt sind.

Einzelprojekt im Kurs SB52.2 Smart Applications, HTW Berlin, Wintersemester 2026/27.

## Lokal starten

Voraussetzungen: Git und Node.js ab Version 22.12 (`node -v`). Beim ersten Start wird Internet gebraucht, für die Pakete und die Schriften.

```bash
git clone https://github.com/dominikwohland/eventklar.git
cd eventklar
npm ci
npx prisma migrate deploy
npx prisma generate
npm run dev
```

Danach http://localhost:3000 öffnen. Beendet wird die App mit `Strg + C`.

- `migrate deploy` legt die Datenbank `prisma/dev.db` an, `generate` erzeugt den Datenbank-Client. Beides ist nur beim ersten Mal nötig und nach einem `git pull` mit geändertem Datenmodell.
- Eine `.env` oder ein Datenbankserver ist nicht nötig.
- Die Datenbank ist am Anfang leer, Beispieldaten gibt es nicht.
- Fehlt die Gestaltung oder erscheint `[object Event]`: App beenden, `rm -rf .next` ausführen und neu starten.

## Was die App kann

| Feature | Inhalt | Regel aus `SPEC.md` |
|---|---|---|
| F-001 | Kunden und Events anlegen; ein Event ist erst mit Unterschrift und eingegangener Anzahlung verbindlich reserviert | BR2 |
| F-002 | Dienstleister anlegen; eine Auswahlhilfe sortiert sie nach Anlass | BR1 |
| F-003 | Dienstleister je Gewerk buchen; die App zeigt, ob die Buchung verbindlich ist und markiert eine überschrittene Drei-Wochen-Frist | BR3 |
| F-004 | Planbudget und Kosten je Event und Gewerk vergleichen; höhere verbindliche Kosten brauchen eine ausdrückliche Freigabe | BR4 |
| F-005 | Aufgaben je Event mit Fälligkeit, Status und Zuständigkeit; Überfälliges wird markiert | |
| F-006 | Kundenangebot je Event in Versionen führen; es gilt die zuletzt bestätigte Version, ein höherer Preis braucht eine Freigabe | BR5, BR4 |

### Einmal durchspielen

1. Unter „Gewerke“ ein Gewerk anlegen, unter „Dienstleister“ einen Anbieter.
2. Unter „Kunden“ einen Kunden anlegen, ihn öffnen und ein Event erfassen.
3. Das Event öffnen. Dort stehen Reservierungsnachweis, Kundenangebot, Planbeträge, Buchungen und Aufgaben.

### Bewusst nicht enthalten

Verträge, Rechnungen und Zahlungen, Eventvorlagen, die Verfügbarkeitsübersicht sowie Termine und Ansprechpartner sind Phase 2 (`docs/backlog.md`). Eine Anmeldung und getrennte Zugriffsrechte gibt es ebenfalls nicht.

## Tests

```bash
npm test
npm run lint
npm run build
```

Die Business Rules liegen als reine Funktionen in `lib/` und werden ohne Datenbank getestet.

## Technik und Dokumentation

Next.js, TypeScript, Tailwind CSS, SQLite über Prisma 7, Vitest.

| Datei | Inhalt |
|---|---|
| `SPEC.md` | Fachliche Grundlage aus den zwei Kundeninterviews |
| `docs/backlog.md` | Features und Status |
| `docs/decisions.md` | Entscheidungen mit Begründung, offene Punkte |
| `docs/architecture.md` | Aufbau der App |
| `AGENTS.md` | Regeln für den Coding-Agenten |

## KI-Angabe

Einziges eingesetztes KI-Werkzeug ist Claude (Anthropic).

Das Coden habe ich, Dominik Wohland, von Claude machen lassen. Die beiden Kundeninterviews habe ich selbst geführt und mir die Fragen dafür selbst ausgedacht.

| Teil | Werkzeug und Anteil |
|---|---|
| `SPEC.md` (bis 07.11.2026) | Mit Claude überarbeitet |
| `AGENTS.md` (bis 27.11.2026) | Auf Basis der Kursvorlage aus Moodle mit Claude erstellt |
| Backlog (27.11.2026) | Mit Claude erstellt |
| F-001 bis F-003 mit Layout (bis 27.11.2026) | Code komplett von Claude geschrieben |
| F-004 bis F-006, Korrekturen zu BR1 bis BR3 und an den Formularen aus F-001 bis F-003 sowie Start ohne `.env` (27.12.2026) | Code, Tests und Dokumentation von Claude (Claude Opus 5.6 in Claude Code) geschrieben. Dominik Wohland hat die Pläne und die Übernahme freigegeben. |
| Diese README (27.12.2026) | Text von Claude geschrieben, Plan von Dominik Wohland freigegeben |
