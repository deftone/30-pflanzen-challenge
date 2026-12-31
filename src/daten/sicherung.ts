import { db, type AppDatenbank, type EigenePflanze, type Eintrag } from './db'
import { istTag, montagVon } from './kalender'
import { KATEGORIEN } from './katalog'
import { eintragId } from './woche'

const APP = '30-pflanzen-challenge'
/** Nur erhöhen, wenn ältere Fassungen der App die Datei nicht mehr richtig lesen würden. */
const FORMAT_VERSION = 1

export interface Sicherung {
  erstelltAm: string
  eintraege: Eintrag[]
  eigene: EigenePflanze[]
}

/** Die Datei passt nicht. Die Meldung ist für die Anzeige gedacht. */
export class SicherungsFehler extends Error {}

/** Schreibt alle Daten in einen JSON-Text. */
export async function erstelleSicherung(d: AppDatenbank = db, jetzt = new Date()): Promise<string> {
  // Beide Tabellen in einer Transaktion lesen, damit der Stand zusammenpasst.
  const [eintraege, eigene] = await d.transaction('r', d.eintraege, d.eigene, () => Promise.all([d.eintraege.toArray(), d.eigene.toArray()]))
  return JSON.stringify({ app: APP, art: 'sicherung', formatVersion: FORMAT_VERSION, erstelltAm: jetzt.toISOString(), eintraege, eigene })
}

/** Prüft eine Sicherung vollständig, ohne etwas zu ändern. */
export function leseSicherung(text: string): Sicherung {
  const wurzel = leseJson(text)
  if (!istObjekt(wurzel) || wurzel.app !== APP || wurzel.art !== 'sicherung') {
    throw new SicherungsFehler('Das ist keine Sicherung dieser App.')
  }
  const { formatVersion, erstelltAm, eintraege, eigene } = wurzel
  if (typeof formatVersion === 'number' && formatVersion > FORMAT_VERSION) {
    throw new SicherungsFehler('Die Sicherung stammt aus einer neueren Fassung der App. Bitte aktualisiere die App zuerst.')
  }
  if (formatVersion !== FORMAT_VERSION || !istZeitpunkt(erstelltAm)) throw new SicherungsFehler('Die Sicherung ist beschädigt.')
  return {
    erstelltAm,
    eintraege: pruefeListe(eintraege, istEintrag, 'Einträgen'),
    eigene: pruefeListe(eigene, istEigene, 'eigenen Pflanzen'),
  }
}

/** Ersetzt alle Daten durch die Sicherung. Schlägt etwas fehl, bleibt der alte Stand erhalten. */
export async function stelleWiederHer(s: Sicherung, d: AppDatenbank = db): Promise<void> {
  await d.transaction('rw', d.eintraege, d.eigene, async () => {
    await d.eintraege.clear()
    await d.eigene.clear()
    await d.eintraege.bulkAdd(s.eintraege)
    await d.eigene.bulkAdd(s.eigene)
  })
}

function leseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    throw new SicherungsFehler('Die Datei ist keine Sicherung oder unvollständig.')
  }
}

function pruefeListe<T extends { id: string }>(liste: unknown, passt: (wert: unknown) => wert is T, was: string): T[] {
  if (!Array.isArray(liste)) throw new SicherungsFehler('Die Sicherung ist beschädigt.')
  const gute = liste.filter(passt)
  if (gute.length < liste.length) {
    throw new SicherungsFehler(`Die Sicherung ist beschädigt, ${liste.length - gute.length} von ${liste.length} ${was} sind nicht lesbar.`)
  }
  if (new Set(gute.map((w) => w.id)).size < gute.length) throw new SicherungsFehler('Die Sicherung ist beschädigt, sie enthält etwas doppelt.')
  return gute
}

/** Die Pflanze muss nicht in der Liste stehen, denn entfernte eigene Pflanzen bleiben in alten Wochen erhalten. */
function istEintrag(wert: unknown): wert is Eintrag {
  return istObjekt(wert) && istTag(wert.woche) && montagVon(wert.woche) === wert.woche &&
    istText(wert.pflanzeId) && wert.id === eintragId(wert.woche, wert.pflanzeId) &&
    istText(wert.name) && istKategorie(wert.kategorie) && typeof wert.zeit === 'number' && Number.isFinite(wert.zeit)
}

function istEigene(wert: unknown): wert is EigenePflanze {
  return istObjekt(wert) && istText(wert.id) && wert.id.startsWith('eigen-') && istText(wert.name) && istKategorie(wert.kategorie)
}

function istKategorie(wert: unknown): boolean {
  return KATEGORIEN.some((k) => k.id === wert)
}

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === 'object' && wert !== null && !Array.isArray(wert)
}

function istText(wert: unknown): wert is string {
  return typeof wert === 'string' && wert.trim() !== ''
}

function istZeitpunkt(wert: unknown): wert is string {
  return typeof wert === 'string' && !Number.isNaN(Date.parse(wert))
}
