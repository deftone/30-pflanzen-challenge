import Dexie, { type Table } from 'dexie'
import type { Tag } from './kalender'
import type { KategorieId } from './katalog'

export interface EigenePflanze {
  id: string
  name: string
  kategorie: KategorieId
}

/** Ein Strich auf der Liste. */
export interface Eintrag {
  /** Montag der Woche und Pflanze zusammen. Dadurch kann jede Pflanze pro Woche nur einmal zählen. */
  id: string
  /** Montag der Woche. */
  woche: Tag
  pflanzeId: string
  /** Name und Kategorie stehen mit dabei, damit der Verlauf auch ohne die Pflanzenliste lesbar bleibt. */
  name: string
  kategorie: KategorieId
  zeit: number
}

/** Die lokale Datenbank im Browser. Neue Tabellen kommen in eine neue version(). */
export class AppDatenbank extends Dexie {
  eintraege!: Table<Eintrag, string>
  eigene!: Table<EigenePflanze, string>

  constructor(name = '30-pflanzen-challenge') {
    super(name)
    this.version(1).stores({ eintraege: 'id, woche', eigene: 'id' })
  }
}

export const db = new AppDatenbank()
