import type { Eintrag } from './db'
import { montagVon, plusTage, type Tag } from './kalender'
import { ZIEL } from './woche'

export interface Wochenserie {
  /** Die meisten Pflanzen in einer Woche. 0, solange es keinen Eintrag gibt. */
  besteWoche: number
  /** Wochen mit 30 Pflanzen direkt hintereinander bis jetzt. */
  aktuell: number
  laengste: number
}

export function wochenserie(eintraege: Pick<Eintrag, 'woche'>[], heute: Tag): Wochenserie {
  // Jede Pflanze hat pro Woche höchstens einen Eintrag, deshalb genügt es, die Einträge zu zählen.
  const jeWoche = new Map<Tag, number>()
  for (const { woche } of eintraege) jeWoche.set(woche, (jeWoche.get(woche) ?? 0) + 1)

  const zaehlt = (montag: Tag) => (jeWoche.get(montag) ?? 0) >= ZIEL
  /** Zählt von dieser Woche an rückwärts. */
  const laengeBis = (montag: Tag) => {
    let laenge = 0
    while (zaehlt(plusTage(montag, -7 * laenge))) laenge++
    return laenge
  }

  const dieseWoche = montagVon(heute)
  return {
    besteWoche: Math.max(0, ...jeWoche.values()),
    // Die laufende Woche kann die Serie nur verlängern. Solange sie nicht zählt, gilt der Stand der letzten Woche.
    aktuell: laengeBis(zaehlt(dieseWoche) ? dieseWoche : plusTage(dieseWoche, -7)),
    laengste: Math.max(0, ...[...jeWoche.keys()].map(laengeBis)),
  }
}
