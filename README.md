# 30-Pflanzen-Challenge

Digitale Strichliste für 30 verschiedene Pflanzen pro Woche, Montag bis Sonntag. Installierbar, offline nutzbar, alle Daten bleiben auf dem Gerät.

## Starten

Node.js 26 oder neuer.

```
npm install
npm run dev
```

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | App lokal starten |
| `npm test` | Tests ausführen |
| `npm run build` | Fertige App nach `dist` bauen |
| `npm run preview` | Fertige App lokal ansehen, auch offline |

## Veröffentlichen

Jeder Push auf `main` testet, baut und veröffentlicht die App über GitHub Pages.
Einmalig nötig: im Repository unter Settings, Pages als Source „GitHub Actions“ wählen.

## Aufbau

- `src/daten/katalog.ts`: Pflanzenliste, Suche und Regeln, was nicht zählt
- `src/daten/woche.ts`: Striche, Wochenwechsel, Verlauf, eigene Pflanzen
- `src/daten/serie.ts`: beste Woche und Wochenserie
- `src/daten/abzeichen.ts`: Abzeichen mit Bedingung und Bild
- `src/daten/einstellungen.ts`: Einstellungen, gespeichert im `localStorage`
- `src/daten/sicherung.ts`: Sicherung erstellen, prüfen und wiederherstellen
- `src/daten/datei.ts`: Datei herausgeben, als Download oder über das Teilen-Menü
- `src/daten/db.ts`: Datenbank (IndexedDB mit Dexie)
- `src/seiten`: die vier Seiten
- `src/stil.css`: Farben und Schrift
