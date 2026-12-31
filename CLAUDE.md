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
- `src/daten/db.ts`: Datenbank. Änderungen an Tabellen immer als neue `version()`, sonst gehen Daten auf den Handys verloren
- `src/daten/kalender.ts`: Tage als Text „2026-12-30“, gerechnet in UTC
- `src/seiten/WocheSeite.tsx`: Hauptansicht, unter `/woche/:montag` auch für frühere Wochen
- Ein Eintrag gehört zu einer Woche, nicht zu einem Tag. `zeit` ist der Moment des Antippens und liegt bei Nachträgen nach der Woche.

## Entscheidungen

- Die letzte Woche steht immer im Verlauf, damit sie sich nachtragen lässt. Ältere leere Wochen erscheinen dort nicht.
- Entfernte eigene Pflanzen bleiben in früheren Wochen sichtbar und abwählbar.
- Serien und Abzeichen werden aus den Einträgen berechnet und nie gespeichert, damit Nachträge sofort wirken.

## Prüfen

Vor jedem Commit: `npm test` und `npm run build`. Ein Push auf `main` veröffentlicht sofort.

## Stand (31.12.2026)

- Nachtragen in früheren Wochen: gebaut.
- Als Nächstes: Wochenserie, danach Abzeichen. Vorbild ist die Ballaststoff-App.
