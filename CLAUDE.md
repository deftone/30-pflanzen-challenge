# 30-Pflanzen-Challenge

PWA zum Zählen verschiedener Pflanzen, Ziel 30 pro Woche, Montag bis Sonntag. React, TypeScript, Vite, Dexie (IndexedDB), vite-plugin-pwa, GitHub Pages.

## Regeln

- Namen im Code, Kommentare und Texte sind deutsch. In der App wird geduzt.
- Motivieren ohne Druck: Die App lobt, was da ist, und kommentiert nie, was fehlt. Keine Warnung, keine Erinnerung, kein Rot.
- Große Schrift und Tippflächen von mindestens 3 rem Höhe.
- Kein Konto, kein Tracking, keine Anfragen an andere Server. Die App muss offline laufen, auch Schriften liegen im Projekt.

## Aufbau

- `src/daten/katalog.ts`: Pflanzenliste, Suche und Regeln, was nicht zählt
- `src/daten/woche.ts`: Striche, Verlauf, eigene Pflanzen. Dazu gehört `woche.test.ts`
- `src/daten/serie.ts`: beste Woche und Wochenserie. Anzeige in `src/komponenten/Serienstand.tsx`
- `src/daten/abzeichen.ts`: Liste der Abzeichen mit Bedingung und Bild, dazu der Vergleich vor und nach dem Eintragen. Ein neues Abzeichen braucht nur einen Eintrag dort und einen Fall im Test. Gezeichnet in `src/komponenten/AbzeichenBild.tsx`
- `src/daten/einstellungen.ts`: wie viele Wochen der Verlauf zeigt und ob Abzeichen zu sehen sind. Liegt im `localStorage`, weil es nur die Anzeige betrifft. Auswahl in `VerlaufEinstellung.tsx` und `AbzeichenEinstellung.tsx` in `src/komponenten`, auf der Seite „Einstellungen“
- `src/daten/sicherung.ts`: Sicherung als JSON erstellen, prüfen, wiederherstellen (ersetzt alles). Neue Tabellen dort ergänzen, ein Test achtet darauf
- `src/daten/datei.ts`: Datei herausgeben, auf iOS über das Teilen-Menü, sonst als Download. Bedienung in `src/komponenten/SicherungBereich.tsx` auf der Seite „Einstellungen“
- `src/daten/db.ts`: Datenbank. Änderungen an Tabellen immer als neue `version()`, sonst gehen Daten auf den Handys verloren
- `src/daten/kalender.ts`: Tage als Text „2026-12-30“, gerechnet in UTC
- `src/seiten/WocheSeite.tsx`: Hauptansicht, unter `/woche/:montag` auch für frühere Wochen
- Ein Eintrag gehört zu einer Woche, nicht zu einem Tag. `zeit` ist der Moment des Antippens und liegt bei Nachträgen nach der Woche.

## Entscheidungen

- Die letzte Woche steht immer im Verlauf, damit sie sich nachtragen lässt. Ältere leere Wochen erscheinen dort nicht.
- Entfernte eigene Pflanzen bleiben in früheren Wochen sichtbar und abwählbar.
- Eine Woche zählt ab 30 Pflanzen für die Serie. Die laufende Woche kann sie nur verlängern, nie beenden. Angezeigt wird sie erst ab 2 Wochen, ihr Ende wird nicht gemeldet.
- Der Verlauf zeigt 2, 4, 8 oder alle vergangenen Wochen, voreingestellt sind 2. Die leere letzte Woche zählt mit. Ältere Wochen bleiben gespeichert und zählen für Serie und Abzeichen.
- Reihenfolge im Verlauf: Serie, letzte Woche, Abzeichen, frühere Wochen. Die Abzeichen sind nur ein Extra und dürfen das Nachtragen nicht verdrängen.
- Abzeichen nennen die Woche, in der sie zum ersten Mal erreicht waren. Offene sind eingeklappt, ohne Prozentwerte und ohne „dir fehlen noch …“.
- Der Hinweis auf ein neues Abzeichen kommt nur direkt nach einem Strich, nie beim Öffnen, nie beim Zurücknehmen und nie, wenn ein Abzeichen verschwindet.
- „Neuland“ vergleicht mit allen früheren Wochen, ein Nachtrag kann es also verschieben oder zurücknehmen.
- Wiederherstellen ersetzt alles, statt zusammenzuführen. Die Einstellung für den Verlauf ist nicht in der Sicherung, und es gibt keine Erinnerung ans Sichern.
- Einstellungen stehen auf einer eigenen Seite, erreichbar über das Symbol oben rechts im Kopf (Vorbild: My Hello Fresh App). „Infos“ enthält nur Infos und einen Link dorthin.
- Abzeichen lassen sich ganz ausblenden, im Verlauf und als Hinweis nach dem Eintragen. Voreingestellt sind sie sichtbar. Die Serie bleibt dabei stehen. Die Einstellung liegt im `localStorage` und ist nicht in der Sicherung.
- Serien und Abzeichen werden aus den Einträgen berechnet und nie gespeichert, damit Nachträge sofort wirken.

## Prüfen

Vor jedem Commit: `npm test` und `npm run build`. Ein Push auf `main` veröffentlicht sofort.

## Stand (01.01.2027)

- Nachtragen in früheren Wochen, Wochenserie, Abzeichen und Einstellung für den Verlauf: gebaut, Vorbild war die Ballaststoff-App.
- Seite „Einstellungen“ mit Verlauf, Abzeichen und Sicherung: fertig und veröffentlicht, auf einem echten Handy noch nicht erprobt.
- Sicherung und Wiederherstellen: fertig und veröffentlicht, auf Android erprobt (31.12.2026). Auf iPhone und iPad noch nicht.
- Offen: im Alltag ausprobieren und die Abzeichen eventuell anpassen.
