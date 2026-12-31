import { db, type AppDatenbank, type EigenePflanze, type Eintrag } from './db'
import { montagVon, plusTage, type Tag } from './kalender'
import { findeGleiche, KATALOG, vereinfache, warumNicht, type KategorieId, type Pflanze } from './katalog'

export const ZIEL = 30

const eintragId = (woche: Tag, pflanzeId: string) => `${woche}|${pflanzeId}`

export function allePflanzen(eigene: EigenePflanze[]): Pflanze[] {
  return [...KATALOG, ...eigene.map((p) => ({ ...p, auch: [] }))].sort((a, b) => a.name.localeCompare(b.name, 'de'))
}

/**
 * Ergänzt Pflanzen, die in der Woche einen Strich haben, aber nicht mehr in der Liste stehen, etwa entfernte eigene.
 * Sonst wäre ihr Strich zu sehen, ließe sich aber nicht zurücknehmen.
 */
export function mitEingetragenen(pflanzen: Pflanze[], eintraege: Pick<Eintrag, 'pflanzeId' | 'name' | 'kategorie'>[]): Pflanze[] {
  const bekannt = new Set(pflanzen.map((p) => p.id))
  const fehlende = eintraege.filter((e) => !bekannt.has(e.pflanzeId)).map((e) => ({ id: e.pflanzeId, name: e.name, kategorie: e.kategorie, auch: [] }))
  return fehlende.length === 0 ? pflanzen : [...pflanzen, ...fehlende].sort((a, b) => a.name.localeCompare(b.name, 'de'))
}

/** Die Striche einer Woche in der Reihenfolge, in der sie gemacht wurden. */
export async function ladeWoche(tag: Tag, d: AppDatenbank = db): Promise<Eintrag[]> {
  return d.eintraege.where('woche').equals(montagVon(tag)).sortBy('zeit')
}

/** Antippen macht einen Strich, nochmal antippen nimmt ihn zurück. */
export async function schalteUm(tag: Tag, pflanze: Pick<Pflanze, 'id' | 'name' | 'kategorie'>, d: AppDatenbank = db): Promise<void> {
  const woche = montagVon(tag)
  const id = eintragId(woche, pflanze.id)
  await d.transaction('rw', d.eintraege, async () => {
    if (await d.eintraege.get(id)) await d.eintraege.delete(id)
    else await d.eintraege.add({ id, woche, pflanzeId: pflanze.id, name: pflanze.name, kategorie: pflanze.kategorie, zeit: Date.now() })
  })
}

export type Pruefung = { fehler: string; gleiche?: Pflanze } | undefined

export function pruefeNeue(name: string, pflanzen: Pflanze[]): Pruefung {
  if (!vereinfache(name).replaceAll('-', '')) return { fehler: 'Bitte gib einen Namen ein.' }
  const gleiche = findeGleiche(name, pflanzen)
  if (gleiche) return { fehler: `${gleiche.name} steht schon in der Liste.`, gleiche }
  const grund = warumNicht(name)
  return grund ? { fehler: grund } : undefined
}

export async function legeAn(name: string, kategorie: KategorieId, d: AppDatenbank = db): Promise<EigenePflanze> {
  const pflanze = { id: `eigen-${vereinfache(name)}`, name: name.trim().replace(/\s+/g, ' '), kategorie }
  await d.eigene.put(pflanze)
  return pflanze
}

/** Entfernt eine eigene Pflanze und ihren Strich in der laufenden Woche. Frühere Wochen bleiben, wie sie waren. */
export async function entferneEigene(id: string, tag: Tag, d: AppDatenbank = db): Promise<void> {
  await d.transaction('rw', d.eigene, d.eintraege, async () => {
    await d.eigene.delete(id)
    await d.eintraege.delete(eintragId(montagVon(tag), id))
  })
}

export interface AlteWoche {
  montag: Tag
  eintraege: Eintrag[]
}

/** So viele vergangene Wochen zeigt der Verlauf. Ältere bleiben gespeichert und zählen für Serie und Abzeichen. */
export const WOCHEN_IM_VERLAUF = 2

/** Die neuesten früheren Wochen mit mindestens einem Strich, die neueste zuerst. Die letzte Woche ist zum Nachtragen immer dabei. */
export async function ladeVerlauf(tag: Tag, d: AppDatenbank = db): Promise<AlteWoche[]> {
  const alle = await d.eintraege.where('woche').below(montagVon(tag)).sortBy('zeit')
  const wochen = new Map<Tag, Eintrag[]>([[plusTage(montagVon(tag), -7), []]])
  for (const e of alle) wochen.set(e.woche, [...(wochen.get(e.woche) ?? []), e])
  return [...wochen].map(([montag, eintraege]) => ({ montag, eintraege }))
    .sort((a, b) => b.montag.localeCompare(a.montag)).slice(0, WOCHEN_IM_VERLAUF)
}

export function zuspruch(anzahl: number, fruehereWoche = false): string {
  if (anzahl === 0 && fruehereWoche) return 'Weißt du noch, was du gegessen hast? Tippe es einfach an.'
  if (anzahl === 0) return 'Eine neue Woche. Tippe an, was du gegessen hast.'
  if (anzahl < 10) return 'Ein guter Anfang.'
  if (anzahl < 20) return 'Schon richtig bunt.'
  if (anzahl < ZIEL) return 'So viel Verschiedenes, toll!'
  return 'Geschafft, das sind 30 Pflanzen! Alles Weitere ist Zugabe.'
}
