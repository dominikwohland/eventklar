# Backlog

Feature-IDs: `F-001` … `F-010`. Ein Feature ist ein Ablauf, den Sabine von Anfang bis Ende in der App durchspielen kann; Datenmodell, Oberfläche, Regeln und Tests gehören jeweils dazu. Phase 1 ist der von Sabine festgelegte V1-Kern (höchstens 5 Features), Phase 2 sind die ausdrücklich zurückgestellten und noch zu terminierenden Themen. Fachliche Grundlage: `SPEC.md` (Fassung nach Meeting 2).

| ID | Name | Phase | Status | BR/Entitäten |
|---|---|---|---|---|
| F-001 | Kunde und Event anlegen und verbindlich reservieren | 1 | fertig | BR2; Kunde, Event, Reservierungsnachweis (B1, B8) |
| F-002 | Dienstleister anlegen und auswählen | 1 | fertig | BR1; Dienstleister |
| F-003 | Buchung anlegen und verbindlich bestätigen | 1 | fertig | BR3; Gewerk, Buchung (B2, B3, B4) |
| F-004 | Budget je Event verfolgen | 1 | fertig | BR4; Gewerkbudget, Buchung (B6, B7) |
| F-005 | Aufgaben je Event führen | 1 | fertig | Aufgabe (B5) |
| F-006 | Angebote, Nachträge und Angebotsversionen pflegen | 2 | fertig | BR4, BR5; Angebotsversion, Event |
| F-007 | Rechnungen und Zahlungen verfolgen | 2 | offen | BR2; Buchung, Reservierungsnachweis |
| F-008 | Eventvorlagen anwenden | 2 | offen | NA1; Event, Dienstleister, Aufgabe |
| F-009 | Anbieter- und Verfügbarkeitsübersicht über Events | 2 | offen | Dienstleister, Buchung, Event |
| F-010 | Termine, Location und Ansprechpartner verwalten | 2 | offen | Event |

## Abdeckung der Business Rules

| Regel | Feature |
|---|---|
| BR1 – Dienstleisterauswahl | F-002 |
| BR2 – Kundenreservierung | F-001, F-007 |
| BR3 – Dienstleisterbestätigung | F-003 |
| BR4 – Persönliche Freigabe | F-004, F-006 |
| BR5 – Angebotsversion | F-006 |
| NA1 – Wiederverwendbare Eventvorlagen | F-008 |

## Hinweise

- Phase 1 folgt den drei V1-Bereichen aus M2-F07: Eventübersicht und Dienstleisterbuchungen (F-001, F-002, F-003), Budgettracking (F-004) und Aufgaben je Event (F-005).
- Rollen und Zugriffsrechte (M2-F04), Layout, Design und Projekt-Setup erhalten kein eigenes Feature; sie entstehen beim ersten Feature, das sie braucht.
- Phase 2 bündelt V2 (Verträge/Angebotsversionen, Rechnungen/Zahlungen, Vorlagen) und die noch zu terminierenden Themen (Verfügbarkeitsübersicht, Termine/Location, Ansprechpartner).
